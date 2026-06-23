using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class AttendanceRecord
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }
        
        [ForeignKey("EmployeeId")]
        public virtual Employee Employee { get; set; } = null!;

        public DateTime Date { get; set; }
        
        public DateTime? ClockInTime { get; set; }
        public DateTime? ClockOutTime { get; set; }

        [MaxLength(50)]
        public string Status { get; set; } = "Present"; // Present, Absent, Half-Day

        [MaxLength(20)]
        public string? ClockInIPAddress { get; set; }
        
        [MaxLength(20)]
        public string? ClockOutIPAddress { get; set; }

        // Store Latitude, Longitude, etc. as JSON or separate columns for Geofencing
        [MaxLength(255)]
        public string? ClockInLocation { get; set; }
        
        [MaxLength(255)]
        public string? ClockOutLocation { get; set; }
    }
}
