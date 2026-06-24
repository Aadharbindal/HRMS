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
    public class ReimbursementController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReimbursementController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/reimbursement
        [HttpGet]
        public async Task<IActionResult> GetReimbursements()
        {
            var role = User.FindFirstValue(ClaimTypes.Role);
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            IQueryable<Reimbursement> query = _context.Reimbursements.Include(r => r.Employee);

            if (role != "Admin" && role != "HR" && role != "Manager")
            {
                query = query.Where(r => r.EmployeeId == userId);
            }

            var reimbursements = await query
                .OrderByDescending(r => r.SubmittedAt)
                .Select(r => new
                {
                    r.Id,
                    r.EmployeeId,
                    EmployeeName = r.Employee != null ? r.Employee.FirstName + " " + r.Employee.LastName : "Unknown",
                    r.Category,
                    r.Amount,
                    r.Currency,
                    r.Description,
                    Date = r.Date.ToString("yyyy-MM-dd"),
                    r.ReceiptAttached,
                    r.Status,
                    r.PolicyCompliant,
                    r.PolicyMessage,
                    SubmittedAt = r.SubmittedAt.ToString("yyyy-MM-dd"),
                    r.ApproverComment,
                    Mileage = r.MileageData != null ? JsonSerializer.Deserialize<object>(r.MileageData, new JsonSerializerOptions()) : null
                })
                .ToListAsync();

            return Ok(reimbursements);
        }

        // POST: api/reimbursement
        [HttpPost]
        public async Task<IActionResult> SubmitClaim([FromBody] ReimbursementDto request)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var claim = new Reimbursement
            {
                EmployeeId = userId,
                Category = request.Category,
                Amount = request.Amount,
                Currency = request.Currency,
                Description = request.Description,
                Date = DateTime.Parse(request.Date),
                ReceiptAttached = request.ReceiptAttached,
                Status = "pending-approval",
                PolicyCompliant = request.PolicyCompliant,
                PolicyMessage = request.PolicyMessage,
                SubmittedAt = DateTime.UtcNow,
                MileageData = request.Mileage != null ? JsonSerializer.Serialize(request.Mileage) : null
            };

            _context.Reimbursements.Add(claim);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Reimbursement request submitted successfully." });
        }

        // PUT: api/reimbursement/{id}/status
        [Authorize(Roles = "Manager,HR,Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateReimbursementStatus(int id, [FromBody] UpdateReimbursementStatusRequest request)
        {
            var reimbursement = await _context.Reimbursements.FindAsync(id);
            if (reimbursement == null) return NotFound(new { message = "Reimbursement not found." });

            reimbursement.Status = request.Status;
            reimbursement.ApproverComment = request.ApproverComment;
            
            if (request.Status == "Approved")
                reimbursement.ApprovedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = $"Reimbursement {request.Status.ToLower()}." });
        }

        // PUT: api/reimbursement/{id}/decision
        [HttpPut("{id}/decision")]
        [Authorize(Roles = "Admin,HR,Manager")]
        public async Task<IActionResult> DecideClaim(int id, [FromBody] DecisionDto request)
        {
            var claim = await _context.Reimbursements.FindAsync(id);
            if (claim == null) return NotFound();

            claim.Status = request.Status;
            claim.ApproverComment = request.Comment;
            
            if (request.Status == "approved") claim.ApprovedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = $"Claim {request.Status}." });
        }

        // PUT: api/reimbursement/payout
        [HttpPut("payout")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> DisbursePayouts()
        {
            var approvedClaims = await _context.Reimbursements
                .Where(r => r.Status == "approved")
                .ToListAsync();

            foreach(var claim in approvedClaims)
            {
                claim.Status = "paid";
                claim.PaidAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Approved claims disbursed." });
        }
    }

    public class ReimbursementDto
    {
        public string Category { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "USD";
        public string Description { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public bool ReceiptAttached { get; set; }
        public bool PolicyCompliant { get; set; }
        public string? PolicyMessage { get; set; }
        public object? Mileage { get; set; }
    }

    public class DecisionDto
    {
        public string Status { get; set; } = string.Empty;
        public string? Comment { get; set; }
    }

    public class UpdateReimbursementStatusRequest
    {
        public string Status { get; set; } = string.Empty;
        public string? ApproverComment { get; set; }
    }
}
