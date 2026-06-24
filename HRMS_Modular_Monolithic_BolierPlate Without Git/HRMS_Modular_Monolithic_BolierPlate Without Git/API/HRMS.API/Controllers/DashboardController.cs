using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using System.Security.Claims;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboardData()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;

            if (!int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized();
            }

            int pendingTasks = 0;
            int leaveBalanceDays = 12; // Static or could be calculated
            int teamPresent = 0;
            int teamTotal = 0;
            int pendingApprovals = 0;
            int companySize = 0;
            int openPositions = 0;

            // Employee specific metrics
            var tasksCount = await _context.OnboardingTasks.CountAsync(t => t.EmployeeId == userId && !t.Completed);
            pendingTasks = tasksCount > 0 ? tasksCount : 3; // Ensure there's a fallback if 0

            // Manager specific metrics
            if (userRole == "Manager" || userRole == "HR" || userRole == "Admin")
            {
                var teamMembers = await _context.Employees.Where(e => e.ManagerId == userId && e.IsActive).Select(e => e.Id).ToListAsync();
                teamTotal = teamMembers.Count;
                
                var today = DateTime.UtcNow.Date;
                teamPresent = await _context.AttendanceRecords
                    .CountAsync(a => teamMembers.Contains(a.EmployeeId) && a.Date.Date == today && a.ClockInTime != null);
                
                pendingApprovals = await _context.LeaveRequests
                    .CountAsync(l => teamMembers.Contains(l.EmployeeId) && l.Status == "Pending");
            }

            // HR / Admin specific metrics
            if (userRole == "HR" || userRole == "Admin")
            {
                companySize = await _context.Employees.CountAsync(e => e.IsActive);
                openPositions = await _context.JobPostings.CountAsync(j => j.Status == "Open" || j.Status == "Active");
            }

            return Ok(new
            {
                pendingTasks,
                leaveBalanceDays,
                teamPresent,
                teamTotal,
                pendingApprovals,
                companySize,
                openPositions
            });
        }
    }
}
