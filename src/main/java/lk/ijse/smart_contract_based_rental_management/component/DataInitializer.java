package lk.ijse.smart_contract_based_rental_management.component;

import lk.ijse.smart_contract_based_rental_management.entity.Role;
import lk.ijse.smart_contract_based_rental_management.entity.User;
import lk.ijse.smart_contract_based_rental_management.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepo.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("malshanir6@gmail.com");
            admin.setRole(Role.ADMIN);
            userRepo.save(admin);
        }
    }
}
