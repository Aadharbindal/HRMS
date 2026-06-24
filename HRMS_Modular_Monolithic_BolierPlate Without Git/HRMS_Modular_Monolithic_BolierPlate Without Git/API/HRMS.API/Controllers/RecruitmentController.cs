using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using HRMS.API.Models;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RecruitmentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public RecruitmentController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/recruitment/jobs
        [HttpGet("jobs")]
        public async Task<IActionResult> GetJobs()
        {
            var jobs = await _context.JobPostings
                .Include(j => j.Candidates)
                .OrderByDescending(j => j.PostedDate)
                .Select(j => new
                {
                    j.Id,
                    j.Title,
                    j.Department,
                    j.Location,
                    j.Type,
                    j.Status,
                    j.PostedDate,
                    CandidateCount = j.Candidates.Count
                })
                .ToListAsync();

            return Ok(jobs);
        }

        // POST: api/recruitment/jobs
        [HttpPost("jobs")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> CreateJob([FromBody] JobPostingDto request)
        {
            var job = new JobPosting
            {
                Title = request.Title,
                Department = request.Department,
                Location = request.Location,
                Type = request.Type,
                Status = "Active",
                PostedDate = DateTime.UtcNow
            };

            _context.JobPostings.Add(job);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Job posting created successfully." });
        }

        // GET: api/recruitment/candidates
        [HttpGet("candidates")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> GetCandidates()
        {
            var candidates = await _context.Candidates
                .Include(c => c.JobPosting)
                .OrderByDescending(c => c.AppliedDate)
                .Select(c => new
                {
                    c.Id,
                    c.JobPostingId,
                    JobTitle = c.JobPosting != null ? c.JobPosting.Title : "Unknown",
                    c.FirstName,
                    c.LastName,
                    c.Email,
                    c.Status,
                    c.AppliedDate
                })
                .ToListAsync();

            return Ok(candidates);
        }

        // POST: api/recruitment/candidates
        [HttpPost("candidates")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> AddCandidate([FromBody] CandidateDto request)
        {
            var candidate = new Candidate
            {
                JobPostingId = request.JobPostingId,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Status = "Applied",
                AppliedDate = DateTime.UtcNow
            };

            _context.Candidates.Add(candidate);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Candidate added successfully." });
        }

        // PUT: api/recruitment/candidates/{id}/status
        [HttpPut("candidates/{id}/status")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> UpdateCandidateStatus(int id, [FromBody] CandidateStatusDto request)
        {
            var candidate = await _context.Candidates.FindAsync(id);
            if (candidate == null) return NotFound();

            candidate.Status = request.Status;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Candidate status updated." });
        }
    }

    public class JobPostingDto
    {
        public string Title { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
    }

    public class CandidateDto
    {
        public int JobPostingId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class CandidateStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }
}
