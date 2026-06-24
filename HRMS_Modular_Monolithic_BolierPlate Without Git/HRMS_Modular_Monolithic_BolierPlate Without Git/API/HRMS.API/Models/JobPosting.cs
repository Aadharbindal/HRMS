using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class JobPosting
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Department { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Location { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Type { get; set; } = string.Empty; // Full-time, Part-time, Contract

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Active"; // Active, Closed

        [Required]
        public DateTime PostedDate { get; set; } = DateTime.UtcNow;

        public virtual ICollection<Candidate> Candidates { get; set; } = new List<Candidate>();
    }
}
