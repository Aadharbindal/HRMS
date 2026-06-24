using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class LeaveBalance
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(50)]
        public string LeaveType { get; set; } = string.Empty; // casual, sick, personal, maternity, paternity, lwp, comp-off

        public int TotalDays { get; set; } = 0;
        public int UsedDays { get; set; } = 0;
        public int PendingDays { get; set; } = 0;
        public int CarriedForward { get; set; } = 0;
        public int Encashed { get; set; } = 0;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
