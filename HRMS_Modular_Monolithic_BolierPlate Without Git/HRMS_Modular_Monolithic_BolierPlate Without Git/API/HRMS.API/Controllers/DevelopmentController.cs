using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using HRMS.API.Models;
using System.Security.Claims;
using System.Text.Json;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DevelopmentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DevelopmentController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/development/training
        [HttpGet("training")]
        public async Task<IActionResult> GetTraining()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var training = await _context.EmployeeTrainings
                .Where(t => t.EmployeeId == userId)
                .Select(t => new
                {
                    t.Id,
                    t.Title,
                    t.Category,
                    t.Description,
                    t.DurationMinutes,
                    t.DueDate,
                    t.Progress,
                    t.Mandatory,
                    Contents = JsonSerializer.Deserialize<List<object>>(t.Contents, (JsonSerializerOptions?)null)
                })
                .ToListAsync();

            return Ok(training);
        }

        // GET: api/development/onboarding
        [HttpGet("onboarding")]
        public async Task<IActionResult> GetOnboarding()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var tasks = await _context.OnboardingTasks
                .Where(t => t.EmployeeId == userId)
                .OrderBy(t => t.Id)
                .Select(t => new
                {
                    t.Id,
                    t.Title,
                    t.Description,
                    t.IconName,
                    t.Completed
                })
                .ToListAsync();

            return Ok(tasks);
        }

        // PUT: api/development/onboarding/{id}/toggle
        [HttpPut("onboarding/{id}/toggle")]
        public async Task<IActionResult> ToggleOnboardingTask(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var task = await _context.OnboardingTasks.FirstOrDefaultAsync(t => t.Id == id && t.EmployeeId == userId);
            
            if (task == null) return NotFound();

            task.Completed = !task.Completed;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Task toggled", completed = task.Completed });
        }
    }
}
