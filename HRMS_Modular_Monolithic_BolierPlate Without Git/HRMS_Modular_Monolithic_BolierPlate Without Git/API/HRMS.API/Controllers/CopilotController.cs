using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace HRMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CopilotController : ControllerBase
    {
        public class CopilotRequest
        {
            public List<ChatMessage> Messages { get; set; } = new List<ChatMessage>();
            public string CurrentView { get; set; } = string.Empty;
            public string UserRole { get; set; } = string.Empty;
            public bool IsOnboarding { get; set; } = false;
        }

        public class ChatMessage
        {
            public string Role { get; set; } = string.Empty;
            public string Content { get; set; } = string.Empty;
        }

        [HttpPost]
        public IActionResult Chat([FromBody] CopilotRequest request)
        {
            var lastUserMessage = request.Messages.LastOrDefault(m => m.Role == "user")?.Content.ToLower() ?? "";
            string responseMessage = "I am the HR Copilot. I can help you with onboarding, policies, and navigation.";

            if (request.IsOnboarding || request.CurrentView.Contains("onboarding"))
            {
                if (lastUserMessage.Contains("profile"))
                    responseMessage = "To complete your profile, click on your avatar in the top right, go to Settings, and fill out your Emergency Contacts.";
                else if (lastUserMessage.Contains("payroll") || lastUserMessage.Contains("benefits"))
                    responseMessage = "Payroll setup requires your direct deposit form. You can upload this securely in the Documents module.";
                else
                    responseMessage = "Welcome to the team! I notice you're on the onboarding page. Do you need help checking off any of those tasks?";
            }
            else if (request.CurrentView.Contains("training"))
            {
                responseMessage = "I see you're looking at Training. Reminder: Information Security Basics is mandatory and due within 14 days of your start date!";
            }
            else if (lastUserMessage.Contains("leave") || lastUserMessage.Contains("time off") || lastUserMessage.Contains("pto"))
            {
                responseMessage = "You can request time off by navigating to the Leave module from the bottom menu. Enter your dates and reason, and it will be sent to your manager for approval.";
            }
            else if (lastUserMessage.Contains("kudos") || lastUserMessage.Contains("recognize"))
            {
                responseMessage = "Want to recognize a teammate? Head over to the Culture > Recognition tab and click 'Give Kudos'!";
            }

            // Simulate slight delay for "typing" effect on frontend
            Thread.Sleep(500);

            return Ok(new { message = responseMessage });
        }
    }
}
