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
    public class PerformanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PerformanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/performance/goals
        [HttpGet("goals")]
        public async Task<IActionResult> GetGoals()
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var goals = await _context.Goals
                .Where(g => g.EmployeeId == userId)
                .OrderBy(g => g.DueDate)
                .ToListAsync();

            return Ok(goals);
        }

        // POST: api/performance/goals
        [HttpPost("goals")]
        public async Task<IActionResult> CreateGoal([FromBody] GoalDto request)
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var goal = new Goal
            {
                EmployeeId = userId,
                Title = request.Title,
                Description = request.Description,
                DueDate = request.DueDate,
                Progress = 0,
                Status = "On Track"
            };

            _context.Goals.Add(goal);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Goal created successfully." });
        }

        // PUT: api/performance/goals/{id}/progress
        [HttpPut("goals/{id}/progress")]
        public async Task<IActionResult> UpdateGoalProgress(int id, [FromBody] int progress)
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var goal = await _context.Goals.FirstOrDefaultAsync(g => g.Id == id && g.EmployeeId == userId);
            if (goal == null) return NotFound();

            goal.Progress = progress;
            if (progress >= 100)
            {
                goal.Progress = 100;
                goal.Status = "Completed";
            }
            else if (goal.DueDate < DateTime.UtcNow)
            {
                goal.Status = "At Risk";
            }
            else
            {
                goal.Status = "On Track";
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Progress updated." });
        }

        // GET: api/performance/feedbacks
        [HttpGet("feedbacks")]
        public async Task<IActionResult> GetFeedbacks()
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var feedbacks = await _context.Feedbacks
                .Include(f => f.Reviewer)
                .Where(f => f.EmployeeId == userId)
                .OrderByDescending(f => f.Date)
                .Select(f => new
                {
                    f.Id,
                    f.Content,
                    f.Rating,
                    f.Date,
                    ReviewerName = f.Reviewer != null ? $"{f.Reviewer.FirstName} {f.Reviewer.LastName}" : "Unknown"
                })
                .ToListAsync();

            return Ok(feedbacks);
        }

        // POST: api/performance/feedbacks
        [HttpPost("feedbacks")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> SubmitFeedback([FromBody] FeedbackDto request)
        {
            var reviewerIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(reviewerIdString) || !int.TryParse(reviewerIdString, out int reviewerId))
            {
                return Unauthorized();
            }

            var feedback = new Feedback
            {
                EmployeeId = request.EmployeeId,
                ReviewerId = reviewerId,
                Content = request.Content,
                Rating = request.Rating,
                Date = DateTime.UtcNow
            };

            _context.Feedbacks.Add(feedback);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Feedback submitted." });
        }
    }

    public class GoalDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime DueDate { get; set; }
    }

    public class FeedbackDto
    {
        public int EmployeeId { get; set; }
        public string Content { get; set; } = string.Empty;
        public int? Rating { get; set; }
    }
}
