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
    public class AnnouncementsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnnouncementsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/announcements
        [HttpGet]
        public async Task<IActionResult> GetAnnouncements()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var announcements = await _context.Announcements
                .Include(a => a.Author)
                .OrderByDescending(a => a.PublishedAt)
                .Select(a => new
                {
                    a.Id,
                    a.Priority,
                    a.Category,
                    a.Title,
                    AuthorName = a.Author != null ? a.Author.FirstName + " " + a.Author.LastName : "HR Team",
                    a.PublishedAt,
                    a.Content,
                    a.AttachmentUrl,
                    a.Views,
                    a.Likes,
                    a.Comments,
                    // Parse AcknowledgedBy array and see if current userId is inside it
                    Acknowledged = a.AcknowledgedBy.Contains($"\"{userId}\"")
                })
                .ToListAsync();

            return Ok(announcements);
        }

        // POST: api/announcements
        [HttpPost]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> CreateAnnouncement([FromBody] AnnouncementDto request)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var announcement = new Announcement
            {
                AuthorId = userId,
                Priority = request.Priority,
                Category = request.Category,
                Title = request.Title,
                Content = request.Content,
                PublishedAt = DateTime.UtcNow,
                AttachmentUrl = request.AttachmentUrl,
                Views = 0,
                Likes = 0,
                Comments = 0,
                AcknowledgedBy = "[]"
            };

            _context.Announcements.Add(announcement);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Announcement created successfully." });
        }

        // PUT: api/announcements/{id}/like
        [HttpPut("{id}/like")]
        public async Task<IActionResult> LikeAnnouncement(int id)
        {
            var announcement = await _context.Announcements.FindAsync(id);
            if (announcement == null) return NotFound(new { message = "Announcement not found." });

            announcement.Likes++;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Announcement liked successfully.", likes = announcement.Likes });
        }

        // PUT: api/announcements/{id}/acknowledge
        [HttpPut("{id}/acknowledge")]
        public async Task<IActionResult> Acknowledge(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            
            var announcement = await _context.Announcements.FindAsync(id);
            if (announcement == null) return NotFound();

            var ackList = JsonSerializer.Deserialize<List<string>>(announcement.AcknowledgedBy) ?? new List<string>();

            if (!ackList.Contains(userId))
            {
                ackList.Add(userId);
                announcement.AcknowledgedBy = JsonSerializer.Serialize(ackList);
                await _context.SaveChangesAsync();
            }

            return Ok(new { message = "Acknowledged." });
        }
    }

    public class AnnouncementDto
    {
        public string Priority { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? AttachmentUrl { get; set; }
    }
}
