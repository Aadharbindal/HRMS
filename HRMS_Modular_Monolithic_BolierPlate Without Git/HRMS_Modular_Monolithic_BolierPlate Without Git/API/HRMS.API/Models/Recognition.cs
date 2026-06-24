using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class Recognition
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int FromEmployeeId { get; set; }

        [Required]
        public int ToEmployeeId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000)]
        public string Message { get; set; } = string.Empty;

        [Required]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int Likes { get; set; } = 0;
        public int Comments { get; set; } = 0;

        [ForeignKey("FromEmployeeId")]
        public virtual Employee? FromEmployee { get; set; }

        [ForeignKey("ToEmployeeId")]
        public virtual Employee? ToEmployee { get; set; }
    }
}
