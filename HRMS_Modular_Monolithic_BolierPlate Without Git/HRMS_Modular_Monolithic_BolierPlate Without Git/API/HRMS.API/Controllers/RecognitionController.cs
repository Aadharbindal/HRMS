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
    public class RecognitionController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public RecognitionController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/recognition
        [HttpGet]
        public async Task<IActionResult> GetRecognitions()
        {
            var recognitions = await _context.Recognitions
                .Include(r => r.FromEmployee)
                .Include(r => r.ToEmployee)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    ToEmployeeName = r.ToEmployee != null ? r.ToEmployee.FirstName + " " + r.ToEmployee.LastName : "Unknown",
                    FromEmployeeName = r.FromEmployee != null ? r.FromEmployee.FirstName + " " + r.FromEmployee.LastName : "Unknown",
                    r.Category,
                    r.Message,
                    r.CreatedAt,
                    r.Likes,
                    r.Comments,
                    Liked = false // we can keep a separate table to track if current user liked it, but hardcoded for now
                })
                .ToListAsync();

            return Ok(recognitions);
        }

        // POST: api/recognition
        [HttpPost]
        public async Task<IActionResult> GiveKudos([FromBody] RecognitionDto request)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var recognition = new Recognition
            {
                FromEmployeeId = userId,
                ToEmployeeId = request.ToEmployeeId,
                Category = request.Category,
                Message = request.Message,
                CreatedAt = DateTime.UtcNow,
                Likes = 0,
                Comments = 0
            };

            _context.Recognitions.Add(recognition);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Kudos sent successfully." });
        }

        // PUT: api/recognition/{id}/like
        [HttpPut("{id}/like")]
        public async Task<IActionResult> LikeRecognition(int id)
        {
            var recognition = await _context.Recognitions.FindAsync(id);
            if (recognition == null) return NotFound(new { message = "Recognition not found." });

            recognition.Likes++;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Recognition liked successfully.", likes = recognition.Likes });
        }
    }

    public class RecognitionDto
    {
        public int ToEmployeeId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
    }
}
