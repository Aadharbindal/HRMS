using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using HRMS.API.Data;
using HRMS.API.Models;

namespace HRMS.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class ClockInRequest
        {
            public int EmployeeId { get; set; }
            public string? IPAddress { get; set; }
            public string? Location { get; set; }
        }

        [HttpPost("clock-in")]
        public async Task<IActionResult> ClockIn([FromBody] ClockInRequest request)
        {
            int employeeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            
            // Verify employee exists
            var employee = await _context.Employees.FindAsync(employeeId);
            if (employee == null) return NotFound("Employee not found");

            // Check if already clocked in today
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);
            var existingRecord = await _context.AttendanceRecords
                .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date >= today && a.Date < tomorrow);

            if (existingRecord != null)
                return BadRequest("Already clocked in today");

            var record = new AttendanceRecord
            {
                EmployeeId = employeeId,
                Date = DateTime.UtcNow,
                ClockInTime = DateTime.UtcNow,
                Status = "Present",
                ClockInIPAddress = request.IPAddress,
                ClockInLocation = request.Location
            };

            _context.AttendanceRecords.Add(record);
            await _context.SaveChangesAsync();

            return Ok(record);
        }

        public class ClockOutRequest
        {
            public int EmployeeId { get; set; }
            public string? IPAddress { get; set; }
            public string? Location { get; set; }
        }

        [HttpPost("clock-out")]
        public async Task<IActionResult> ClockOut([FromBody] ClockOutRequest request)
        {
            int employeeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);
            var record = await _context.AttendanceRecords
                .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date >= today && a.Date < tomorrow);

            if (record == null) return NotFound("No clock-in record found for today");
            if (record.ClockOutTime != null) return BadRequest("Already clocked out");

            record.ClockOutTime = DateTime.UtcNow;
            record.ClockOutIPAddress = request.IPAddress;
            record.ClockOutLocation = request.Location;

            await _context.SaveChangesAsync();

            return Ok(record);
        }

        [HttpGet("history/{employeeIdParam}")]
        public async Task<IActionResult> GetHistory(int employeeIdParam)
        {
            int employeeId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (employeeIdParam == 0)
            {
                employeeIdParam = employeeId;
            }
            
            // Allow admin to view anyone's history, otherwise enforce own history
            if (role != "Admin" && employeeIdParam != employeeId)
            {
                return Forbid();
            }

            var history = await _context.AttendanceRecords
                .Where(a => a.EmployeeId == employeeIdParam)
                .OrderByDescending(a => a.Date)
                .ToListAsync();

            return Ok(history);
        }

        [HttpDelete("reset-today/{employeeId}")]
        public async Task<IActionResult> ResetToday(int employeeId)
        {
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);
            var records = await _context.AttendanceRecords
                .Where(a => a.EmployeeId == employeeId && a.Date >= today && a.Date < tomorrow)
                .ToListAsync();

            _context.AttendanceRecords.RemoveRange(records);
            await _context.SaveChangesAsync();

            return Ok($"Deleted {records.Count} records for today.");
        }

        // GET: api/attendance/team — Returns today's attendance status for the manager's team
        [Authorize(Roles = "Admin,HR,Manager")]
        [HttpGet("team")]
        public async Task<IActionResult> GetTeamAttendance()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = User.FindFirstValue(ClaimTypes.Role);
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            // Get all employees (if HR/Admin get all, if Manager get only direct reports)
            IQueryable<Employee> empQuery = _context.Employees.Where(e => e.IsActive);
            if (role == "Manager")
                empQuery = empQuery.Where(e => e.ManagerId == userId);

            var employees = await empQuery.ToListAsync();
            var employeeIds = employees.Select(e => e.Id).ToList();

            // Get today's attendance for those employees
            var todayRecords = await _context.AttendanceRecords
                .Where(a => employeeIds.Contains(a.EmployeeId) && a.Date >= today && a.Date < tomorrow)
                .ToListAsync();

            // Get approved leaves for today
            var approvedLeaves = await _context.LeaveRequests
                .Where(l => employeeIds.Contains(l.EmployeeId)
                    && l.Status == "Approved"
                    && l.StartDate.Date <= today
                    && l.EndDate.Date >= today)
                .ToListAsync();

            var result = employees.Select(emp =>
            {
                var record = todayRecords.FirstOrDefault(r => r.EmployeeId == emp.Id);
                var onLeave = approvedLeaves.Any(l => l.EmployeeId == emp.Id);
                string status;
                string? clockInTime = null;
                string? clockOutTime = null;

                if (record != null)
                {
                    status = "Present";
                    clockInTime = record.ClockInTime.HasValue
                        ? record.ClockInTime.Value.ToLocalTime().ToString("hh:mm tt", System.Globalization.CultureInfo.InvariantCulture)
                        : null;
                    clockOutTime = record.ClockOutTime.HasValue
                        ? record.ClockOutTime.Value.ToLocalTime().ToString("hh:mm tt", System.Globalization.CultureInfo.InvariantCulture)
                        : null;
                }
                else if (onLeave)
                {
                    status = "On Leave";
                }
                else
                {
                    status = "Absent";
                }

                return new
                {
                    emp.Id,
                    Name = $"{emp.FirstName} {emp.LastName}",
                    emp.Department,
                    emp.Designation,
                    Status = status,
                    ClockInTime = clockInTime,
                    ClockOutTime = clockOutTime
                };
            }).OrderBy(e => e.Status == "Present" ? 0 : e.Status == "On Leave" ? 1 : 2).ToList();

            return Ok(result);
        }
    }
}
