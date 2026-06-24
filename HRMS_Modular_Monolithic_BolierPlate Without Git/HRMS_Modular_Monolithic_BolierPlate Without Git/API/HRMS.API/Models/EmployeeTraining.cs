using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class EmployeeTraining
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        public int DurationMinutes { get; set; }
        public DateTime DueDate { get; set; }
        public int Progress { get; set; } = 0;
        public bool Mandatory { get; set; } = false;

        // Serialized JSON for the array of sub-contents (videos, docs, etc)
        [Required]
        public string Contents { get; set; } = "[]";

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
