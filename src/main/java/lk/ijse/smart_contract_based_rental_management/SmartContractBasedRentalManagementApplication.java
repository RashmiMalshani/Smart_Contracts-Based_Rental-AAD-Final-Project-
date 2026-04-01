package lk.ijse.smart_contract_based_rental_management;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SmartContractBasedRentalManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartContractBasedRentalManagementApplication.class, args);
    }

}
