using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class ValueContribution
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        public int? EmployeeId { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Tags { get; set; } = string.Empty; // Comma separated

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "pending";

        public int AwardedPoints { get; set; } = 0;
        public int SuggestedPoints { get; set; } = 0;

        [Required]
        public DateTime Date { get; set; } = DateTime.UtcNow;

        public bool IsOpportunity { get; set; } = false;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
