using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class OnboardingTask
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
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string IconName { get; set; } = "FileText"; // e.g., 'User', 'FileText', 'PlayCircle', 'Settings'

        public bool Completed { get; set; } = false;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
