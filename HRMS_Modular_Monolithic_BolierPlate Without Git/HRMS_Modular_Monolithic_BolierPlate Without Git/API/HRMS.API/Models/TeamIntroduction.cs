using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class TeamIntroduction
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(100)]
        public string TeamMemberName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string TeamMemberRole { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string Bio { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Expertise { get; set; } = string.Empty;

        [MaxLength(500)]
        public string FunFact { get; set; } = string.Empty;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
