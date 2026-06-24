using HRMS.API;
using HRMS.API.Data;
using HRMS.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.AspNetCore.Http.Timeouts;
var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddEnvironmentVariables();
// Removed broken KeyVault config
// Request timeout: configurable via RequestTimeout:Seconds (default 90). Used by ASP.NET, Kestrel,
// and GraphQL.
int requestTimeoutSeconds = builder.Configuration.GetValue<int>("RequestTimeout:Seconds", 90);

builder.Services.AddRequestTimeouts(options =>
{
    options.DefaultPolicy = new RequestTimeoutPolicy
    {
        Timeout = TimeSpan.FromSeconds(requestTimeoutSeconds),
        TimeoutStatusCode = StatusCodes.Status504GatewayTimeout
    };
});

// Register IHttpContextAccessor for GraphQL telemetry initializer
builder.Services.AddHttpContextAccessor();

// Configure EF Core with PostgreSQL
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Postgres")));

// Configure JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["Secret"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!))
    };
});

// Removed Application Insights
//builder.Services.AddApplicationInsightsTelemetry(options =>
//{
//    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
//});

// Configure custom sampling telemetry processor to reduce costs significantly (10% sampling = 90%
// cost reduction)
//builder.Services.AddApplicationInsightsTelemetryProcessor<SamplingTelemetryProcessor>();

// Ensure TelemetryClient is available for DI.
//builder.Services.AddSingleton<TelemetryClient>();

// Configure Kestrel: larger request body and configurable timeouts (RequestTimeout:Seconds)
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 105 * 1024 * 1024;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(requestTimeoutSeconds);
    options.Limits.KeepAliveTimeout = TimeSpan.FromSeconds(Math.Max(requestTimeoutSeconds + 30, 120));
});

// Add services to the container.
var startup = new Startup();
startup.ConfigureServices(builder.Services, builder.Configuration);

var app = builder.Build();

app.Logger.LogInformation($"Current environment: {app.Environment.EnvironmentName}");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}

startup.Configure(app, app.Environment, builder.Configuration);
// Auto-create database schema
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    dbContext.Database.ExecuteSqlRaw("CREATE SCHEMA IF NOT EXISTS hrms;");
    
    try {
        var createScript = dbContext.Database.GenerateCreateScript();
        dbContext.Database.ExecuteSqlRaw(createScript);
    } catch (Exception ex) {
        Console.WriteLine("Tables already exist or failed to create: " + ex.Message);
    }

    if (!dbContext.Employees.Any())
    {
        dbContext.Employees.Add(new Employee
        {
            FirstName = "Alice",
            LastName = "Johnson",
            Email = "alice@example.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
            Role = "Employee",
            Department = "Engineering",
            Designation = "Software Engineer"
        });
        dbContext.SaveChanges();
    }

    if (!dbContext.JobPostings.Any())
    {
        dbContext.JobPostings.Add(new JobPosting
        {
            Title = "Senior React Developer",
            Department = "Engineering",
            Location = "Remote (US/IN)",
            Type = "Full-time",
            Status = "Active",
            PostedDate = DateTime.UtcNow
        });
        dbContext.JobPostings.Add(new JobPosting
        {
            Title = "Product Manager",
            Department = "Product",
            Location = "HQ (NY)",
            Type = "Full-time",
            Status = "Active",
            PostedDate = DateTime.UtcNow
        });
        dbContext.SaveChanges();
    }
}

app.Run();