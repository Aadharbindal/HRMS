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

            // Automatically assign default onboarding tasks
            var defaultTasks = new List<OnboardingTask>
            {
                new OnboardingTask { EmployeeId = employee.Id, Title = "Complete Employee Profile", Description = "Fill out your emergency contacts and personal details.", IconName = "User", Completed = false },
                new OnboardingTask { EmployeeId = employee.Id, Title = "Read Company Handbook", Description = "Review our policies, mission, and core values.", IconName = "FileText", Completed = false },
                new OnboardingTask { EmployeeId = employee.Id, Title = "Watch Security Training", Description = "Mandatory 15-minute video on data security.", IconName = "PlayCircle", Completed = false },
                new OnboardingTask { EmployeeId = employee.Id, Title = "Setup Payroll & Benefits", Description = "Add your bank account details for direct deposit.", IconName = "Settings", Completed = false }
            };
            _context.OnboardingTasks.AddRange(defaultTasks);

            // Automatically assign default training module
            var defaultTraining = new EmployeeTraining
            {
                EmployeeId = employee.Id,
                Title = "Information Security Basics",
                Category = "compliance",
                Description = "Annual required module covering data protection, phishing, and physical office security.",
                DurationMinutes = 45,
                DueDate = DateTime.UtcNow.AddDays(14),
                Progress = 0,
                Mandatory = true,
                Contents = "[{\"id\":1,\"type\":\"video\",\"title\":\"Phishing 101\",\"durationMinutes\":15,\"completed\":false},{\"id\":2,\"type\":\"document\",\"title\":\"Data Handling Policy\",\"durationMinutes\":10,\"completed\":false},{\"id\":3,\"type\":\"quiz\",\"title\":\"Security Knowledge Check\",\"durationMinutes\":20,\"completed\":false}]"
            };
            _context.EmployeeTrainings.Add(defaultTraining);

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

        [HttpPost("migrate")]
        public async Task<IActionResult> Migrate()
        {
            var sql = @"
                ALTER TABLE ""Employees"" ADD COLUMN IF NOT EXISTS ""IsActive"" boolean NOT NULL DEFAULT TRUE;
                ALTER TABLE ""Employees"" ADD COLUMN IF NOT EXISTS ""Salary"" numeric(18,2) NOT NULL DEFAULT 0;
                ALTER TABLE ""Employees"" ADD COLUMN IF NOT EXISTS ""ManagerId"" integer;

                CREATE TABLE IF NOT EXISTS ""LeaveRequests"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""StartDate"" timestamp with time zone NOT NULL,
                    ""EndDate"" timestamp with time zone NOT NULL,
                    ""Type"" character varying(50) NOT NULL,
                    ""Reason"" character varying(500) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""AppliedOn"" timestamp with time zone NOT NULL,
                    CONSTRAINT ""FK_LeaveRequests_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""AttendanceRecords"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Date"" timestamp with time zone NOT NULL,
                    ""ClockInTime"" timestamp with time zone,
                    ""ClockOutTime"" timestamp with time zone,
                    ""Status"" character varying(50) NOT NULL,
                    ""ClockInIPAddress"" character varying(20),
                    ""ClockOutIPAddress"" character varying(20),
                    ""ClockInLocation"" character varying(255),
                    ""ClockOutLocation"" character varying(255),
                    CONSTRAINT ""FK_AttendanceRecords_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Payslips"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Month"" integer NOT NULL,
                    ""Year"" integer NOT NULL,
                    ""BasicSalary"" numeric(18,2) NOT NULL,
                    ""Allowances"" numeric(18,2) NOT NULL DEFAULT 0,
                    ""Deductions"" numeric(18,2) NOT NULL DEFAULT 0,
                    ""NetSalary"" numeric(18,2) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""GeneratedOn"" timestamp with time zone NOT NULL,
                    ""PaidOn"" timestamp with time zone,
                    CONSTRAINT ""FK_Payslips_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Goals"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Title"" character varying(200) NOT NULL,
                    ""Description"" character varying(1000) NOT NULL,
                    ""Progress"" integer NOT NULL DEFAULT 0,
                    ""DueDate"" timestamp with time zone NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    CONSTRAINT ""FK_Goals_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Feedbacks"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""ReviewerId"" integer NOT NULL,
                    ""Content"" character varying(2000) NOT NULL,
                    ""Rating"" integer,
                    ""Date"" timestamp with time zone NOT NULL,
                    CONSTRAINT ""FK_Feedbacks_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE,
                    CONSTRAINT ""FK_Feedbacks_Employees_ReviewerId"" FOREIGN KEY (""ReviewerId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""JobPostings"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""Title"" character varying(200) NOT NULL,
                    ""Department"" character varying(100) NOT NULL,
                    ""Location"" character varying(100) NOT NULL,
                    ""Type"" character varying(50) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""PostedDate"" timestamp with time zone NOT NULL
                );

                CREATE TABLE IF NOT EXISTS ""Candidates"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""JobPostingId"" integer NOT NULL,
                    ""FirstName"" character varying(100) NOT NULL,
                    ""LastName"" character varying(100) NOT NULL,
                    ""Email"" character varying(200) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""AppliedDate"" timestamp with time zone NOT NULL,
                    CONSTRAINT ""FK_Candidates_JobPostings_JobPostingId"" FOREIGN KEY (""JobPostingId"") REFERENCES ""JobPostings"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Documents"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Name"" character varying(200) NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""UploadedAt"" timestamp with time zone NOT NULL,
                    ""FileSize"" character varying(50) NOT NULL,
                    ""FileType"" character varying(20) NOT NULL,
                    ""RejectionReason"" character varying(500),
                    ""ExpiryDate"" timestamp with time zone,
                    CONSTRAINT ""FK_Documents_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Reimbursements"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Amount"" numeric(18,2) NOT NULL,
                    ""Currency"" character varying(10) NOT NULL,
                    ""Description"" character varying(1000) NOT NULL,
                    ""Date"" timestamp with time zone NOT NULL,
                    ""ReceiptAttached"" boolean NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""PolicyCompliant"" boolean NOT NULL,
                    ""PolicyMessage"" character varying(500),
                    ""SubmittedAt"" timestamp with time zone NOT NULL,
                    ""ApproverComment"" character varying(1000),
                    ""ApprovedAt"" timestamp with time zone,
                    ""PaidAt"" timestamp with time zone,
                    ""MileageData"" character varying(1000),
                    CONSTRAINT ""FK_Reimbursements_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""ValueContributions"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer,
                    ""Title"" character varying(200) NOT NULL,
                    ""Description"" character varying(1000) NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Tags"" character varying(500) NOT NULL,
                    ""Status"" character varying(50) NOT NULL,
                    ""AwardedPoints"" integer NOT NULL,
                    ""SuggestedPoints"" integer NOT NULL,
                    ""Date"" timestamp with time zone NOT NULL,
                    ""IsOpportunity"" boolean NOT NULL,
                    CONSTRAINT ""FK_ValueContributions_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Recognitions"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""FromEmployeeId"" integer NOT NULL,
                    ""ToEmployeeId"" integer NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Message"" character varying(1000) NOT NULL,
                    ""CreatedAt"" timestamp with time zone NOT NULL,
                    ""Likes"" integer NOT NULL,
                    ""Comments"" integer NOT NULL,
                    CONSTRAINT ""FK_Recognitions_Employees_FromEmployeeId"" FOREIGN KEY (""FromEmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE,
                    CONSTRAINT ""FK_Recognitions_Employees_ToEmployeeId"" FOREIGN KEY (""ToEmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""Announcements"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""AuthorId"" integer NOT NULL,
                    ""Priority"" character varying(50) NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Title"" character varying(200) NOT NULL,
                    ""Content"" text NOT NULL,
                    ""PublishedAt"" timestamp with time zone NOT NULL,
                    ""AttachmentUrl"" character varying(500),
                    ""Views"" integer NOT NULL,
                    ""Likes"" integer NOT NULL,
                    ""Comments"" integer NOT NULL,
                    ""AcknowledgedBy"" text NOT NULL,
                    CONSTRAINT ""FK_Announcements_Employees_AuthorId"" FOREIGN KEY (""AuthorId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""EmployeeTrainings"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Title"" character varying(200) NOT NULL,
                    ""Category"" character varying(100) NOT NULL,
                    ""Description"" character varying(1000) NOT NULL,
                    ""DurationMinutes"" integer NOT NULL,
                    ""DueDate"" timestamp with time zone NOT NULL,
                    ""Progress"" integer NOT NULL,
                    ""Mandatory"" boolean NOT NULL,
                    ""Contents"" text NOT NULL,
                    CONSTRAINT ""FK_EmployeeTrainings_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""OnboardingTasks"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Title"" character varying(200) NOT NULL,
                    ""Description"" character varying(500) NOT NULL,
                    ""IconName"" character varying(50) NOT NULL,
                    ""Completed"" boolean NOT NULL,
                    CONSTRAINT ""FK_OnboardingTasks_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                ALTER TABLE ""OnboardingTasks"" ADD COLUMN IF NOT EXISTS ""Phase"" character varying(50) NOT NULL DEFAULT 'Day 1';
                ALTER TABLE ""OnboardingTasks"" ADD COLUMN IF NOT EXISTS ""Priority"" character varying(50) NOT NULL DEFAULT 'Medium';
                ALTER TABLE ""OnboardingTasks"" ADD COLUMN IF NOT EXISTS ""Assignee"" character varying(100) NOT NULL DEFAULT 'Employee';
                ALTER TABLE ""OnboardingTasks"" ADD COLUMN IF NOT EXISTS ""DueDate"" timestamp with time zone;
                ALTER TABLE ""OnboardingTasks"" ADD COLUMN IF NOT EXISTS ""CompletionDate"" timestamp with time zone;

                CREATE TABLE IF NOT EXISTS ""WelcomeMessages"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""SenderName"" character varying(100) NOT NULL,
                    ""SenderRole"" character varying(100) NOT NULL,
                    ""Message"" text NOT NULL,
                    ""VideoUrl"" character varying(500),
                    CONSTRAINT ""FK_WelcomeMessages_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""RelocationSupports"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""VisaStatus"" character varying(50) NOT NULL,
                    ""AccommodationStatus"" character varying(50) NOT NULL,
                    ""TravelStatus"" character varying(50) NOT NULL,
                    ""LocalBuddyName"" character varying(100),
                    ""LocalBuddyContact"" character varying(100),
                    ""IsActive"" boolean NOT NULL,
                    CONSTRAINT ""FK_RelocationSupports_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""TeamIntroductions"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""TeamMemberName"" character varying(100) NOT NULL,
                    ""TeamMemberRole"" character varying(100) NOT NULL,
                    ""Bio"" character varying(500) NOT NULL,
                    ""Expertise"" character varying(500) NOT NULL,
                    ""FunFact"" character varying(500) NOT NULL,
                    CONSTRAINT ""FK_TeamIntroductions_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""OnboardingMilestones"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""Title"" character varying(100) NOT NULL,
                    ""Description"" character varying(500) NOT NULL,
                    ""ScheduledDate"" timestamp with time zone NOT NULL,
                    ""IsCompleted"" boolean NOT NULL,
                    CONSTRAINT ""FK_OnboardingMilestones_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS ""LeaveBalances"" (
                    ""Id"" integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                    ""EmployeeId"" integer NOT NULL,
                    ""LeaveType"" character varying(50) NOT NULL,
                    ""TotalDays"" integer NOT NULL DEFAULT 0,
                    ""UsedDays"" integer NOT NULL DEFAULT 0,
                    ""PendingDays"" integer NOT NULL DEFAULT 0,
                    ""CarriedForward"" integer NOT NULL DEFAULT 0,
                    ""Encashed"" integer NOT NULL DEFAULT 0,
                    CONSTRAINT ""FK_LeaveBalances_Employees_EmployeeId"" FOREIGN KEY (""EmployeeId"") REFERENCES ""Employees"" (""Id"") ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS ""IX_WelcomeMessages_EmployeeId"" ON ""WelcomeMessages"" (""EmployeeId"");
                CREATE INDEX IF NOT EXISTS ""IX_RelocationSupports_EmployeeId"" ON ""RelocationSupports"" (""EmployeeId"");
                CREATE INDEX IF NOT EXISTS ""IX_TeamIntroductions_EmployeeId"" ON ""TeamIntroductions"" (""EmployeeId"");
                CREATE INDEX IF NOT EXISTS ""IX_OnboardingMilestones_EmployeeId"" ON ""OnboardingMilestones"" (""EmployeeId"");
                CREATE INDEX IF NOT EXISTS ""IX_LeaveBalances_EmployeeId"" ON ""LeaveBalances"" (""EmployeeId"");
            ";
            await _context.Database.ExecuteSqlRawAsync(sql);
            return Ok(new { message = "Database schema updated successfully." });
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
