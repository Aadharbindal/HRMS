using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using System.Security.Claims;
using System.Linq;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAnalytics()
        {
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;

            if (userRole != "Admin" && userRole != "HR" && userRole != "Manager")
            {
                return Forbid();
            }

            var employees = await _context.Employees.Where(e => e.IsActive).ToListAsync();
            var totalEmployees = employees.Count;

            var colors = new[] { "#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4" };
            
            var byDepartment = employees
                .GroupBy(e => string.IsNullOrEmpty(e.Department) ? "Unassigned" : e.Department)
                .Select((g, index) => new
                {
                    name = g.Key,
                    count = g.Count(),
                    color = colors[index % colors.Length]
                })
                .OrderByDescending(d => d.count)
                .ToList();

            var today = DateTime.UtcNow.Date;
            var presentCount = await _context.AttendanceRecords
                .CountAsync(a => a.Date.Date == today && a.ClockInTime != null);
            
            var onLeaveCount = await _context.LeaveRequests
                .CountAsync(l => l.Status == "Approved" && l.StartDate.Date <= today && l.EndDate.Date >= today);

            var absentCount = Math.Max(0, totalEmployees - presentCount - onLeaveCount);

            return Ok(new
            {
                headcount = new
                {
                    total = totalEmployees,
                    growth = "+5%", // Mocked
                    byDepartment = byDepartment
                },
                attrition = new
                {
                    rate = "3.8%", // Mocked
                    trend = "-0.5%" // Mocked
                },
                attendance = new
                {
                    today = new
                    {
                        present = presentCount,
                        absent = absentCount,
                        onLeave = onLeaveCount
                    }
                }
            });
        }
    }
}
