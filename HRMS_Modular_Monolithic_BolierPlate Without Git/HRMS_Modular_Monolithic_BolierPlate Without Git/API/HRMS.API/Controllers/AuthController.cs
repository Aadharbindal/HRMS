using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using HRMS.API.Data;
using HRMS.API.Models;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public class LoginRequest
        {
            public string Email { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.Email == request.Email);
            
            if (employee == null || !BCrypt.Net.BCrypt.Verify(request.Password, employee.PasswordHash))
            {
                return Unauthorized(new { message = "Invalid email or password" });
            }

            var token = GenerateJwtToken(employee);

            return Ok(new
            {
                accessToken = token,
                user = new
                {
                    id = employee.Id,
                    email = employee.Email,
                    name = $"{employee.FirstName} {employee.LastName}",
                    role = employee.Role.ToLower() // "admin" or "employee"
                }
            });
        }

        public class SignupRequest
        {
            public string FirstName { get; set; } = string.Empty;
            public string LastName { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
            public string Role { get; set; } = "Employee";
            public string Department { get; set; } = "General";
            public string Designation { get; set; } = "Staff";
        }

        [HttpPost("signup")]
        public async Task<IActionResult> Signup([FromBody] SignupRequest request)
        {
            // Check if email already exists
            if (await _context.Employees.AnyAsync(e => e.Email.ToLower() == request.Email.ToLower()))
            {
                return BadRequest(new { message = "Email already in use" });
            }

            var employee = new Employee
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = request.Role,
                Department = request.Department,
                Designation = request.Designation
            };

            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(employee);

            return Ok(new
            {
                accessToken = token,
                user = new
                {
                    id = employee.Id,
                    email = employee.Email,
                    name = $"{employee.FirstName} {employee.LastName}",
                    role = employee.Role.ToLower()
                }
            });
        }

        [HttpPost("seed")]
        public async Task<IActionResult> Seed()
        {
            var usersAdded = 0;

            if (!await _context.Employees.AnyAsync(e => e.Email == "admin@example.com"))
            {
                _context.Employees.Add(new Employee
                {
                    FirstName = "System",
                    LastName = "Admin",
                    Email = "admin@example.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                    Role = "Admin",
                    Department = "IT",
                    Designation = "Administrator"
                });
                usersAdded++;
            }

            if (!await _context.Employees.AnyAsync(e => e.Email == "employee@example.com"))
            {
                _context.Employees.Add(new Employee
                {
                    FirstName = "Alice",
                    LastName = "Worker",
                    Email = "employee@example.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                    Role = "Employee",
                    Department = "Engineering",
                    Designation = "Software Engineer"
                });
                usersAdded++;
            }

            if (usersAdded > 0)
            {
                await _context.SaveChangesAsync();
                return Ok(new { message = $"Seeded {usersAdded} users successfully. Use password: password123" });
            }

            return Ok(new { message = "Test users already exist." });
        }

        private string GenerateJwtToken(Employee employee)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var key = Encoding.ASCII.GetBytes(jwtSettings["Secret"]!);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, employee.Id.ToString()),
                new Claim(ClaimTypes.Email, employee.Email),
                new Claim(ClaimTypes.Name, $"{employee.FirstName} {employee.LastName}"),
                new Claim(ClaimTypes.Role, employee.Role)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["ExpirationMinutes"]!)),
                Issuer = jwtSettings["Issuer"],
                Audience = jwtSettings["Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);
            
            return tokenHandler.WriteToken(token);
        }
    }
}
