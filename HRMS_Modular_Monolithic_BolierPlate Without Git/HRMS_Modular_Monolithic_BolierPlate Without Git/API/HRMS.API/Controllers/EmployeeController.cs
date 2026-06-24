using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HRMS.API.Data;
using HRMS.API.Models;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Requires authentication for all routes
    public class EmployeeController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmployeeController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllEmployees()
        {
            // Only allow fetching all employees for Managers, HR, and Admins
            var userRole = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
            
            if (userRole != "Admin" && userRole != "HR" && userRole != "Manager")
            {
                return Forbid();
            }

            var employees = await _context.Employees
                .Select(e => new 
                {
                    e.Id,
                    e.FirstName,
                    e.LastName,
                    e.Email,
                    e.Role,
                    e.Department,
                    e.Designation,
                    e.DateOfJoining,
                    e.IsActive,
                    e.Salary,
                    e.ManagerId
                })
                .ToListAsync();

            return Ok(employees);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetEmployee(int id)
        {
            var employee = await _context.Employees
                .Where(e => e.Id == id)
                .Select(e => new 
                {
                    e.Id,
                    e.FirstName,
                    e.LastName,
                    e.Email,
                    e.Role,
                    e.Department,
                    e.Designation,
                    e.DateOfJoining,
                    e.IsActive,
                    e.Salary,
                    e.ManagerId
                })
                .FirstOrDefaultAsync();

            if (employee == null) return NotFound(new { message = "Employee not found." });

            return Ok(employee);
        }

        [Authorize(Roles = "Admin,HR,Manager")]
        [HttpPost]
        public async Task<IActionResult> CreateEmployee([FromBody] CreateEmployeeRequest request)
        {
            if (await _context.Employees.AnyAsync(e => e.Email.ToLower() == request.Email.ToLower()))
            {
                return BadRequest(new { message = "Email already exists." });
            }

            var employee = new Employee
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Role = request.Role ?? "Employee",
                Department = request.Department ?? "Unassigned",
                Designation = request.Designation ?? "Employee",
                IsActive = true,
                DateOfJoining = DateTime.UtcNow,
                Salary = request.Salary ?? 0,
                ManagerId = request.ManagerId,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!") // Default password
            };

            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Employee created successfully.", id = employee.Id });
        }

        [Authorize(Roles = "Admin,HR")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEmployee(int id, [FromBody] UpdateEmployeeRequest request)
        {
            var employee = await _context.Employees.FindAsync(id);
            if (employee == null) return NotFound(new { message = "Employee not found." });

            employee.FirstName = request.FirstName ?? employee.FirstName;
            employee.LastName = request.LastName ?? employee.LastName;
            employee.Department = request.Department ?? employee.Department;
            employee.Designation = request.Designation ?? employee.Designation;
            employee.Role = request.Role ?? employee.Role;
            
            if (request.IsActive.HasValue) employee.IsActive = request.IsActive.Value;
            if (request.Salary.HasValue) employee.Salary = request.Salary.Value;
            if (request.ManagerId.HasValue) employee.ManagerId = request.ManagerId.Value;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Employee updated successfully." });
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var employee = await _context.Employees.FindAsync(id);
            if (employee == null) return NotFound(new { message = "Employee not found." });

            // Instead of hard delete, we can do soft delete
            employee.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Employee deactivated successfully." });
        }
    }

    public class UpdateEmployeeRequest
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Department { get; set; }
        public string? Designation { get; set; }
        public string? Role { get; set; }
        public bool? IsActive { get; set; }
        public decimal? Salary { get; set; }
        public int? ManagerId { get; set; }
    }

    public class CreateEmployeeRequest
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Department { get; set; }
        public string? Designation { get; set; }
        public string? Role { get; set; }
        public decimal? Salary { get; set; }
        public int? ManagerId { get; set; }
    }
}
