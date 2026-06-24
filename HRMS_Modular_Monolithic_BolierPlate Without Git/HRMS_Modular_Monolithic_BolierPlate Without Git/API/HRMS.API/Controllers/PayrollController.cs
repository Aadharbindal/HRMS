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
    public class PayrollController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PayrollController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/payroll/my-payslips
        [HttpGet("my-payslips")]
        public async Task<IActionResult> GetMyPayslips()
        {
            var userIdString = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var payslips = await _context.Payslips
                .Where(p => p.EmployeeId == userId)
                .OrderByDescending(p => p.Year).ThenByDescending(p => p.Month)
                .Select(p => new
                {
                    p.Id,
                    p.Month,
                    p.Year,
                    p.BasicSalary,
                    p.Allowances,
                    p.Deductions,
                    p.NetSalary,
                    p.Status,
                    p.GeneratedOn,
                    p.PaidOn
                })
                .ToListAsync();

            return Ok(payslips);
        }

        // GET: api/payroll
        [HttpGet]
        [Authorize(Roles = "Admin,HR,Manager")]
        public async Task<IActionResult> GetAllPayslips()
        {
            var payslips = await _context.Payslips
                .Include(p => p.Employee)
                .OrderByDescending(p => p.Year).ThenByDescending(p => p.Month)
                .Select(p => new
                {
                    p.Id,
                    p.EmployeeId,
                    EmployeeName = p.Employee != null ? $"{p.Employee.FirstName} {p.Employee.LastName}" : "Unknown",
                    p.Month,
                    p.Year,
                    p.BasicSalary,
                    p.Allowances,
                    p.Deductions,
                    p.NetSalary,
                    p.Status,
                    p.GeneratedOn,
                    p.PaidOn
                })
                .ToListAsync();

            return Ok(payslips);
        }

        // POST: api/payroll/generate
        [HttpPost("generate")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> GeneratePayroll([FromBody] GeneratePayrollDto request)
        {
            // Get all active employees
            var employees = await _context.Employees.Where(e => e.IsActive).ToListAsync();
            int generatedCount = 0;

            foreach (var emp in employees)
            {
                // Check if already generated for this month/year
                bool exists = await _context.Payslips.AnyAsync(p => p.EmployeeId == emp.Id && p.Month == request.Month && p.Year == request.Year);
                if (exists) continue;

                // Basic Logic for deductions (mocked for simplicity, could calculate leaves)
                // e.g. Unpaid leaves * (BaseSalary / 30)
                decimal deductions = 0;
                decimal allowances = emp.Salary * 0.1m; // Example 10% allowance
                decimal netSalary = emp.Salary + allowances - deductions;

                var payslip = new Payslip
                {
                    EmployeeId = emp.Id,
                    Month = request.Month,
                    Year = request.Year,
                    BasicSalary = emp.Salary,
                    Allowances = allowances,
                    Deductions = deductions,
                    NetSalary = netSalary,
                    Status = "Draft",
                    GeneratedOn = DateTime.UtcNow
                };

                _context.Payslips.Add(payslip);
                generatedCount++;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = $"Generated {generatedCount} payslips for {request.Month}/{request.Year}." });
        }

        // PUT: api/payroll/5/pay
        [HttpPut("{id}/pay")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> MarkAsPaid(int id)
        {
            var payslip = await _context.Payslips.FindAsync(id);
            if (payslip == null) return NotFound(new { message = "Payslip not found." });

            if (payslip.Status == "Paid")
                return BadRequest(new { message = "Payslip is already paid." });

            payslip.Status = "Paid";
            payslip.PaidOn = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Payslip marked as paid successfully." });
        }
    }

    public class GeneratePayrollDto
    {
        public int Month { get; set; }
        public int Year { get; set; }
    }
}
