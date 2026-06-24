using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HRMS.API.Models
{
    public class Announcement
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int AuthorId { get; set; }

        [Required]
        [MaxLength(50)]
        public string Priority { get; set; } = "medium";

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = "general";

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Content { get; set; } = string.Empty;

        [Required]
        public DateTime PublishedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(500)]
        public string? AttachmentUrl { get; set; }

        public int Views { get; set; } = 0;
        public int Likes { get; set; } = 0;
        public int Comments { get; set; } = 0;

        // Comma-separated or JSON list of Employee IDs who acknowledged it
        public string AcknowledgedBy { get; set; } = "[]";

        [ForeignKey("AuthorId")]
        public virtual Employee? Author { get; set; }
    }
}
