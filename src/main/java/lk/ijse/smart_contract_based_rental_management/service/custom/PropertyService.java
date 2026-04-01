package lk.ijse.smart_contract_based_rental_management.service.custom;

import lk.ijse.smart_contract_based_rental_management.dto.PropertyDTO;

import java.util.List;

public interface PropertyService {
    PropertyDTO saveProperty(PropertyDTO propertyDTO);
    PropertyDTO updateProperty(Long id, PropertyDTO propertyDTO);
    void deleteProperty(Long id);
    PropertyDTO getPropertyById(Long id);
    List<PropertyDTO> getAllProperties();
}
