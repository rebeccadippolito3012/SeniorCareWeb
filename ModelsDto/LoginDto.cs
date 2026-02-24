namespace WebApplicationSenioCare.ModelsDto

//Questo DTO rappresenta i dati del form di login.Servono solo email e password.

{
    public class LoginDto
    {
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
    }
}
