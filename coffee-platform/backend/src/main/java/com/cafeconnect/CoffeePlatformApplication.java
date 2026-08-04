package com.cafeconnect;

import com.cafeconnect.entity.PlatformRecord;
import com.cafeconnect.repository.PlatformRecordRepository;
import com.cafeconnect.repository.UserRepository;
import com.cafeconnect.entity.User;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

@SpringBootApplication
public class CoffeePlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(CoffeePlatformApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDemoCafes(PlatformRecordRepository records, ObjectMapper json, UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (!users.existsByEmail("admin@cafeconnect.com")) { User admin=new User();admin.setFirstName("CafeConnect");admin.setLastName("Admin");admin.setEmail("admin@cafeconnect.com");admin.setPhone("9999999999");admin.setPassword(encoder.encode("Admin@123"));admin.setRole(User.Role.ADMIN);admin.setStatus("APPROVED");users.save(admin); }
            if (users.count() == 1) {
                String[][] people = {
                    {"Aarav", "Sharma", "aarav.demo@cafeconnect.com", "CUSTOMER", "APPROVED", "0"}, {"Meera", "Iyer", "meera.demo@cafeconnect.com", "CUSTOMER", "APPROVED", "1"},
                    {"Rohan", "Kapoor", "rohan.demo@cafeconnect.com", "CUSTOMER", "APPROVED", "2"}, {"Ananya", "Reddy", "ananya.demo@cafeconnect.com", "CUSTOMER", "PENDING", "3"},
                    {"Vikram", "Singh", "vikram.demo@cafeconnect.com", "CUSTOMER", "PENDING", "4"}, {"Zoya", "Khan", "zoya.demo@cafeconnect.com", "CUSTOMER", "REJECTED", "5"},
                    {"Karan", "Malhotra", "karan.owner@cafeconnect.com", "CAFE_OWNER", "APPROVED", "1"}, {"Ishita", "Nair", "ishita.owner@cafeconnect.com", "CAFE_OWNER", "APPROVED", "2"},
                    {"Dev", "Mehta", "dev.owner@cafeconnect.com", "CAFE_OWNER", "APPROVED", "4"}, {"Priya", "Das", "priya.owner@cafeconnect.com", "CAFE_OWNER", "PENDING", "6"},
                    {"Arjun", "Rao", "arjun.chef@cafeconnect.com", "CHEF", "APPROVED", "3"}, {"Nisha", "Verma", "nisha.waiter@cafeconnect.com", "WAITER", "APPROVED", "5"}
                };
                for (int i = 0; i < people.length; i++) { String[] p=people[i]; User u=new User();u.setFirstName(p[0]);u.setLastName(p[1]);u.setEmail(p[2]);u.setPhone(String.format("900000%04d",i));u.setPassword(encoder.encode("Demo@123"));u.setRole(User.Role.valueOf(p[3]));u.setStatus(p[4]);u.setCreatedAt(LocalDateTime.now().minusDays(Long.parseLong(p[5])));users.save(u); }
            }
            List<PlatformRecord> cafeRecords = records.findByTypeOrderByCreatedAtDesc("cafe");
            String[][] cafes = {
                {"Bean & Bloom", "Indiranagar", "Bengaluru", "4.8"},
                {"The Daily Grind", "Koramangala", "Bengaluru", "4.6"},
                {"Brew House", "HSR Layout", "Bengaluru", "4.7"},
                {"Roast & Rhythm", "Banjara Hills", "Hyderabad", "4.8"},
                {"Filter & Co.", "Alwarpet", "Chennai", "4.7"},
                {"Harbour Coffee Club", "Bandra West", "Mumbai", "4.9"},
                {"The Pour House", "Koregaon Park", "Pune", "4.7"},
                {"Nordic Bean", "Sector 18", "Noida", "4.6"},
                {"Mitti Coffee Room", "Hauz Khas Village", "New Delhi", "4.8"},
                {"Common Grounds", "Cyber Hub", "Gurugram", "4.7"},
                {"Pink City Roasters", "C-Scheme", "Jaipur", "4.8"},
                {"Park Street Brew Lab", "Park Street", "Kolkata", "4.7"},
                {"Monsoon Malabar", "Fort Kochi", "Kochi", "4.9"},
                {"Pol & Pour", "Navrangpura", "Ahmedabad", "4.6"},
                {"Coastal Bean Co.", "Anjuna", "Goa", "4.8"}
            };
            if (cafeRecords.isEmpty()) {
                for (int i = 0; i < cafes.length; i++) {
                    String[] cafe = cafes[i];
                    Map<String, Object> profile = new LinkedHashMap<>();
                    profile.put("cafeName", cafe[0]); profile.put("name", cafe[0]); profile.put("address", cafe[1]); profile.put("city", cafe[2]); profile.put("rating", cafe[3]);
                    profile.put("openingTime", "08:00 AM"); profile.put("closingTime", "11:00 PM");
                    profile.put("description", "A warm, design-led coffee bar with specialty brews, seasonal plates, and a calm work-friendly atmosphere.");
                    profile.put("imageUrl", new String[]{"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop", "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1200&auto=format&fit=crop", "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1200&auto=format&fit=crop"}[i % 3]);
                    PlatformRecord record = new PlatformRecord(); record.setType("cafe"); record.setPayload(json.writeValueAsString(profile)); records.save(record);
                }
                cafeRecords = records.findByTypeOrderByCreatedAtDesc("cafe");
            }
            List<User> demoOwners = users.findAll().stream().filter(user -> user.getRole() == User.Role.CAFE_OWNER).toList();
            for (int i = 0; i < cafeRecords.size() && !demoOwners.isEmpty(); i++) { PlatformRecord cafe = cafeRecords.get(i); if (cafe.getUserId() == null) { cafe.setUserId(String.valueOf(demoOwners.get(i % demoOwners.size()).getId())); records.save(cafe); } }
            if (records.findByTypeOrderByCreatedAtDesc("menu").isEmpty()) {
                String[][] menu = {
                    {"Cloud Latte", "285", "Velvety double espresso, oat milk, and vanilla cold foam.", "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=900&auto=format&fit=crop"},
                    {"Spanish Cortado", "235", "Bold espresso balanced with condensed milk and cinnamon.", "https://images.unsplash.com/photo-1512568400610-62da28bc8a13?q=80&w=900&auto=format&fit=crop"},
                    {"Iced Matcha Cloud", "315", "Ceremonial matcha, coconut milk, and a silky cold cloud.", "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?q=80&w=900&auto=format&fit=crop"},
                    {"Truffle Mushroom Toast", "345", "Sourdough, herbed mushrooms, truffle cream, and microgreens.", "https://images.unsplash.com/photo-1484723091739-30a097e8f929?q=80&w=900&auto=format&fit=crop"},
                    {"Burnt Basque Cheesecake", "290", "Caramelized top, creamy centre, and seasonal berry compote.", "https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=900&auto=format&fit=crop"}
                };
                for (PlatformRecord cafe : cafeRecords) for (String[] item : menu) {
                    Map<String, Object> data = new LinkedHashMap<>(); data.put("cafeId", String.valueOf(cafe.getId())); data.put("itemName", item[0]); data.put("name", item[0]); data.put("price", Integer.valueOf(item[1])); data.put("description", item[2]); data.put("imageUrl", item[3]); data.put("available", true); data.put("popular", true);
                    PlatformRecord record = new PlatformRecord(); record.setType("menu"); record.setCafeId(String.valueOf(cafe.getId())); record.setPayload(json.writeValueAsString(data)); records.save(record);
                }
            }
            if (records.findByTypeOrderByCreatedAtDesc("table").isEmpty()) {
                for (PlatformRecord cafe : cafeRecords) for (int number = 1; number <= 6; number++) {
                    Map<String, Object> data = new LinkedHashMap<>(); data.put("cafeId", String.valueOf(cafe.getId())); data.put("tableNumber", "T-" + number); data.put("seats", number < 4 ? 2 : number < 6 ? 4 : 6); data.put("status", "Available"); data.put("zone", number < 3 ? "Window" : number < 5 ? "Lounge" : "Terrace");
                    PlatformRecord record = new PlatformRecord(); record.setType("table"); record.setCafeId(String.valueOf(cafe.getId())); record.setPayload(json.writeValueAsString(data)); records.save(record);
                }
            }
        };
    }
}
