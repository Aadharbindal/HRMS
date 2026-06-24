using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class Reimbursement
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

        [Required]
        [MaxLength(10)]
        public string Currency { get; set; } = "USD";

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime Date { get; set; }

        [Required]
        public bool ReceiptAttached { get; set; }

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "pending-approval"; // pending-approval, approved, rejected, paid

        [Required]
        public bool PolicyCompliant { get; set; }

        [MaxLength(500)]
        public string? PolicyMessage { get; set; }

        [Required]
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(1000)]
        public string? ApproverComment { get; set; }

        public DateTime? ApprovedAt { get; set; }
        public DateTime? PaidAt { get; set; }

        // Mileage Specific Data (Serialized JSON or simple string)
        [MaxLength(1000)]
        public string? MileageData { get; set; }

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
