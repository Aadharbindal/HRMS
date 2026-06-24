using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class RelocationSupport
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(50)]
        public string VisaStatus { get; set; } = "Not Required";

        [Required]
        [MaxLength(50)]
        public string AccommodationStatus { get; set; } = "Not Required";

        [Required]
        [MaxLength(50)]
        public string TravelStatus { get; set; } = "Not Required";

        [MaxLength(100)]
        public string? LocalBuddyName { get; set; }
        
        [MaxLength(100)]
        public string? LocalBuddyContact { get; set; }

        public bool IsActive { get; set; } = true;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
