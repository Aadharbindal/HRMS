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
    public class ContributionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ContributionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/contributions
        [HttpGet]
        public async Task<IActionResult> GetContributions()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            // My Contributions
            var myContributions = await _context.ValueContributions
                .Where(c => c.EmployeeId == userId && !c.IsOpportunity)
                .OrderByDescending(c => c.Date)
                .Select(c => new
                {
                    c.Id,
                    c.Title,
                    c.Category,
                    c.Status,
                    c.Description,
                    Tags = c.Tags.Split(',', StringSplitOptions.RemoveEmptyEntries),
                    c.AwardedPoints,
                    c.SuggestedPoints
                })
                .ToListAsync();

            // Opportunities
            var opportunities = await _context.ValueContributions
                .Where(c => c.IsOpportunity)
                .OrderByDescending(c => c.Date)
                .Select(c => new
                {
                    c.Id,
                    c.Title,
                    c.Description,
                    c.SuggestedPoints
                })
                .ToListAsync();

            // Leaderboard: calculate points for each employee
            var leaderboard = await _context.ValueContributions
                .Where(c => c.Status == "completed" && c.EmployeeId != null && !c.IsOpportunity)
                .Include(c => c.Employee)
                .GroupBy(c => new { c.EmployeeId, c.Employee!.FirstName, c.Employee.LastName })
                .Select(g => new
                {
                    EmployeeId = g.Key.EmployeeId,
                    EmployeeName = g.Key.FirstName + " " + g.Key.LastName,
                    TotalPoints = g.Sum(c => c.AwardedPoints)
                })
                .OrderByDescending(x => x.TotalPoints)
                .Take(10)
                .ToListAsync();

            // Assign ranks and mock badges for display
            var rankedLeaderboard = leaderboard.Select((l, index) => new
            {
                Rank = index + 1,
                l.EmployeeId,
                l.EmployeeName,
                l.TotalPoints,
                Badges = index == 0 ? new[] { "Top Contributor", "Innovator" } : new[] { "Contributor" }
            }).ToList();

            return Ok(new
            {
                MyContributions = myContributions,
                Opportunities = opportunities,
                Leaderboard = rankedLeaderboard
            });
        }

        // POST: api/contributions
        [HttpPost]
        public async Task<IActionResult> LogContribution([FromBody] ValueContributionDto request)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var contribution = new ValueContribution
            {
                EmployeeId = userId,
                Title = request.Title,
                Description = request.Description,
                Category = request.Category,
                Tags = request.Tags != null ? string.Join(",", request.Tags) : "",
                Status = "pending", // Usually starts pending until a manager approves it, but we can fast track
                AwardedPoints = 0,
                SuggestedPoints = request.SuggestedPoints,
                Date = DateTime.UtcNow,
                IsOpportunity = false
            };

            // For demo purposes, let's auto-approve it so it shows points immediately
            contribution.Status = "completed";
            contribution.AwardedPoints = request.SuggestedPoints;

            _context.ValueContributions.Add(contribution);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Contribution created successfully." });
        }

        // PUT: api/contributions/{id}/vote
        [HttpPut("{id}/vote")]
        public async Task<IActionResult> VoteContribution(int id)
        {
            var contribution = await _context.ValueContributions.FindAsync(id);
            if (contribution == null) return NotFound(new { message = "Contribution not found." });

            contribution.SuggestedPoints += 10;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Contribution voted successfully.", points = contribution.SuggestedPoints });
        }
    }

    public class ValueContributionDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public List<string> Tags { get; set; } = new List<string>();
        public int SuggestedPoints { get; set; } = 0;
    }
}
