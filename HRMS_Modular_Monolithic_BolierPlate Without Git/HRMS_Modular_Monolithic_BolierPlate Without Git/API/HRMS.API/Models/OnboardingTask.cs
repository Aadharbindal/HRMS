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

        [Required]
        [MaxLength(50)]
        public string Phase { get; set; } = "Pre-joining"; // Pre-joining, Day 1, Week 1, Month 1

        [Required]
        [MaxLength(50)]
        public string Priority { get; set; } = "Medium"; // High, Medium, Low

        [Required]
        [MaxLength(100)]
        public string Assignee { get; set; } = "Employee"; // Employee, IT, HR, Manager

        public DateTime? DueDate { get; set; }

        public DateTime? CompletionDate { get; set; }

        public bool Completed { get; set; } = false;

        [ForeignKey("EmployeeId")]
        public virtual Employee? Employee { get; set; }
    }
}
