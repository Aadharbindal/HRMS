using Microsoft.EntityFrameworkCore;
using HRMS.API.Models;

namespace HRMS.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Employee> Employees { get; set; }
        public DbSet<AttendanceRecord> AttendanceRecords { get; set; }
        public DbSet<LeaveRequest> LeaveRequests { get; set; }
        public DbSet<Payslip> Payslips { get; set; }
        public DbSet<Goal> Goals { get; set; }
        public DbSet<Feedback> Feedbacks { get; set; }
        public DbSet<JobPosting> JobPostings { get; set; }
        public DbSet<Candidate> Candidates { get; set; }
        public DbSet<Document> Documents { get; set; }
        public DbSet<Reimbursement> Reimbursements { get; set; }
        public DbSet<ValueContribution> ValueContributions { get; set; }
        public DbSet<Recognition> Recognitions { get; set; }
        public DbSet<Announcement> Announcements { get; set; }
        public DbSet<EmployeeTraining> EmployeeTrainings { get; set; }
        public DbSet<OnboardingTask> OnboardingTasks { get; set; }
        public DbSet<WelcomeMessage> WelcomeMessages { get; set; }
        public DbSet<RelocationSupport> RelocationSupports { get; set; }
        public DbSet<TeamIntroduction> TeamIntroductions { get; set; }
        public DbSet<OnboardingMilestone> OnboardingMilestones { get; set; }
        public DbSet<LeaveBalance> LeaveBalances { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure relationships
            modelBuilder.Entity<AttendanceRecord>()
                .HasOne(a => a.Employee)
                .WithMany(e => e.AttendanceRecords)
                .HasForeignKey(a => a.EmployeeId)
                .OnDelete(DeleteBehavior.Cascade);
                
            // Make emails unique
            modelBuilder.Entity<Employee>()
                .HasIndex(e => e.Email)
                .IsUnique();
        }
    }
}
