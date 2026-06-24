using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using HRMS.API.Models;
using System.Security.Claims;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LeaveController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LeaveController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Leave
        [HttpGet]
        public async Task<IActionResult> GetLeaves()
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;

            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            IQueryable<LeaveRequest> query = _context.LeaveRequests.Include(l => l.Employee);

            // Regular employees can only see their own leaves
            if (userRole == "Employee")
            {
                query = query.Where(l => l.EmployeeId == userId);
            }
            // Managers could potentially see leaves for their team, but for now we'll let Admin/HR/Manager see all or filter by UI
            
            var leaves = await query.Select(l => new {
                l.Id,
                l.EmployeeId,
                EmployeeName = l.Employee != null ? $"{l.Employee.FirstName} {l.Employee.LastName}" : "Unknown",
                l.StartDate,
                l.EndDate,
                l.Type,
                l.Reason,
                l.Status,
                l.AppliedOn
            }).OrderByDescending(l => l.AppliedOn).ToListAsync();

            return Ok(leaves);
        }

        // POST: api/Leave
        [HttpPost]
        public async Task<IActionResult> RequestLeave([FromBody] LeaveRequestDto request)
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var leaveRequest = new LeaveRequest
            {
                EmployeeId = userId,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Type = request.Type,
                Reason = request.Reason,
                Status = "Pending",
                AppliedOn = DateTime.UtcNow
            };

            _context.LeaveRequests.Add(leaveRequest);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Leave requested successfully.", leaveId = leaveRequest.Id });
        }

        // PUT: api/Leave/5/status
        [Authorize(Roles = "Admin,HR,Manager")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateLeaveStatus(int id, [FromBody] UpdateLeaveStatusDto request)
        {
            var leave = await _context.LeaveRequests.FindAsync(id);
            if (leave == null) return NotFound(new { message = "Leave request not found." });

            if (request.Status != "Approved" && request.Status != "Rejected")
            {
                return BadRequest(new { message = "Invalid status. Must be 'Approved' or 'Rejected'." });
            }

            leave.Status = request.Status;

            await _context.SaveChangesAsync();
            return Ok(new { message = $"Leave request {request.Status.ToLower()}." });
        }

        // GET: api/Leave/balance
        [HttpGet("balance")]
        public async Task<IActionResult> GetLeaveBalance()
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
                return Unauthorized();

            // Fetch persisted balances (from LeaveBalance table)
            var storedBalances = await _context.LeaveBalances
                .Where(b => b.EmployeeId == userId)
                .ToListAsync();

            // Define default leave types available to every employee
            var leaveTypes = new[]
            {
                new { type = "casual", label = "Casual Leave", defaultTotal = 12 },
                new { type = "sick", label = "Sick Leave", defaultTotal = 10 },
                new { type = "personal", label = "Personal Leave", defaultTotal = 5 },
                new { type = "maternity", label = "Maternity Leave", defaultTotal = 90 },
                new { type = "paternity", label = "Paternity Leave", defaultTotal = 15 },
                new { type = "comp-off", label = "Comp Off", defaultTotal = 5 }
            };

            // Compute used and pending days from actual leave requests
            var usedByType = await _context.LeaveRequests
                .Where(l => l.EmployeeId == userId && l.Status == "Approved")
                .GroupBy(l => l.Type.ToLower())
                .Select(g => new { Type = g.Key, Days = g.Count() })
                .ToListAsync();

            var pendingByType = await _context.LeaveRequests
                .Where(l => l.EmployeeId == userId && l.Status == "Pending")
                .GroupBy(l => l.Type.ToLower())
                .Select(g => new { Type = g.Key, Days = g.Count() })
                .ToListAsync();

            var result = leaveTypes.Select(lt =>
            {
                var stored = storedBalances.FirstOrDefault(b => b.LeaveType.ToLower() == lt.type);
                var total = stored?.TotalDays > 0 ? stored.TotalDays : lt.defaultTotal;
                var used = usedByType.FirstOrDefault(u => u.Type == lt.type)?.Days ?? 0;
                var pending = pendingByType.FirstOrDefault(p => p.Type == lt.type)?.Days ?? 0;
                var carried = stored?.CarriedForward ?? 0;
                var encashed = stored?.Encashed ?? 0;
                var available = Math.Max(0, total - used - pending + carried);

                return new
                {
                    Type = lt.type,
                    Label = lt.label,
                    Total = total,
                    Used = used,
                    Pending = pending,
                    Available = available,
                    CarriedForward = carried,
                    Encashed = encashed
                };
            }).ToList();

            return Ok(result);
        }
    }

    public class UpdateLeaveStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }

    public class LeaveRequestDto
    {
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
    }

    public class UpdateLeaveStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }
}
