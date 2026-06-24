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
    public class DocumentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DocumentController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/document
        [HttpGet]
        public async Task<IActionResult> GetDocuments()
        {
            var role = User.FindFirstValue(ClaimTypes.Role);
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            if (role == "Admin" || role == "HR")
            {
                // HR/Admin see all documents, perhaps focusing on 'uploaded' for verification
                var allDocs = await _context.Documents
                    .Include(d => d.Employee)
                    .OrderByDescending(d => d.UploadedAt)
                    .Select(d => new
                    {
                        d.Id,
                        d.EmployeeId,
                        EmployeeName = d.Employee != null ? d.Employee.FirstName + " " + d.Employee.LastName : "Unknown",
                        d.Name,
                        d.Category,
                        d.Status,
                        UploadedAt = d.UploadedAt.ToString("yyyy-MM-dd"),
                        d.FileSize,
                        d.FileType,
                        d.RejectionReason,
                        ExpiryDate = d.ExpiryDate.HasValue ? d.ExpiryDate.Value.ToString("yyyy-MM-dd") : null
                    })
                    .ToListAsync();
                return Ok(allDocs);
            }
            else
            {
                // Employee sees only their documents
                var docs = await _context.Documents
                    .Where(d => d.EmployeeId == userId)
                    .OrderByDescending(d => d.UploadedAt)
                    .Select(d => new
                    {
                        d.Id,
                        d.EmployeeId,
                        d.Name,
                        d.Category,
                        d.Status,
                        UploadedAt = d.UploadedAt.ToString("yyyy-MM-dd"),
                        d.FileSize,
                        d.FileType,
                        d.RejectionReason,
                        ExpiryDate = d.ExpiryDate.HasValue ? d.ExpiryDate.Value.ToString("yyyy-MM-dd") : null
                    })
                    .ToListAsync();
                return Ok(docs);
            }
        }

        // POST: api/document
        [HttpPost]
        public async Task<IActionResult> UploadDocument([FromBody] DocumentUploadDto request)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var doc = new Document
            {
                EmployeeId = userId,
                Name = request.Name,
                Category = request.Category,
                Status = "uploaded",
                UploadedAt = DateTime.UtcNow,
                FileSize = "1.2 MB", // Simulated size
                FileType = request.Name.Contains(".") ? request.Name.Split('.').Last() : "pdf"
            };

            _context.Documents.Add(doc);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Document uploaded successfully." });
        }

        // PUT: api/document/{id}/verify
        [HttpPut("{id}/verify")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> VerifyDocument(int id)
        {
            var doc = await _context.Documents.FindAsync(id);
            if (doc == null) return NotFound();

            doc.Status = "verified";
            doc.RejectionReason = null;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Document verified." });
        }

        // PUT: api/document/{id}/reject
        [HttpPut("{id}/reject")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> RejectDocument(int id, [FromBody] RejectDto request)
        {
            var doc = await _context.Documents.FindAsync(id);
            if (doc == null) return NotFound();

            doc.Status = "rejected";
            doc.RejectionReason = request.Reason;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Document rejected." });
        }

        // DELETE: api/document/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDocument(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var role = User.FindFirstValue(ClaimTypes.Role);

            var doc = await _context.Documents.FindAsync(id);
            if (doc == null) return NotFound();

            // Only owner or HR/Admin can delete
            if (doc.EmployeeId != userId && role != "Admin" && role != "HR")
                return Forbid();

            _context.Documents.Remove(doc);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Document deleted." });
        }
    }

    public class DocumentUploadDto
    {
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
    }

    public class RejectDto
    {
        public string Reason { get; set; } = string.Empty;
    }
}
