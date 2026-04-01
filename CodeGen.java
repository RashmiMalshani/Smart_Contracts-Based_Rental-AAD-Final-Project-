import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class CodeGen {
    public static void main(String[] args) throws Exception {
        String base = "c:/Users/Rashmi/Downloads/spring_mini_pos-main/Smart Contract_Based Rental_Management/src/main/java/lk/ijse/smart_contract_based_rental_management/";
        processDir(new File(base + "entity"));
        processDir(new File(base + "dto"));
    }

    private static void processDir(File dir) throws Exception {
        if (!dir.exists()) return;
        for (File f : dir.listFiles()) {
            if (f.getName().endsWith(".java") && !f.getName().equals("Role.java")) {
                processFile(f);
            }
        }
    }

    private static void processFile(File f) throws Exception {
        List<String> lines = Files.readAllLines(f.toPath());
        StringBuilder gettersSetters = new StringBuilder();
        
        Pattern fieldPattern = Pattern.compile("^\\s*private\\s+([A-Za-z0-9_<>]+)\\s+([A-Za-z0-9_]+)\\s*(?:=|;)");
        
        for (String line : lines) {
            Matcher m = fieldPattern.matcher(line);
            if (m.find()) {
                String type = m.group(1);
                String name = m.group(2);
                String capitalized = name.substring(0, 1).toUpperCase() + name.substring(1);
                
                gettersSetters.append("\n    public ").append(type).append(" get").append(capitalized).append("() {\n");
                gettersSetters.append("        return this.").append(name).append(";\n    }\n");
                
                gettersSetters.append("\n    public void set").append(capitalized).append("(").append(type).append(" ").append(name).append(") {\n");
                gettersSetters.append("        this.").append(name).append(" = ").append(name).append(";\n    }\n");
            }
        }
        
        if (gettersSetters.length() > 0) {
            int lastBraceIndex = -1;
            for (int i = lines.size() - 1; i >= 0; i--) {
                if (lines.get(i).contains("}")) {
                    lastBraceIndex = i;
                    break;
                }
            }
            
            if (lastBraceIndex != -1) {
                String fileContent = String.join("\n", lines);
                int insertPos = fileContent.lastIndexOf("}");
                String newContent = fileContent.substring(0, insertPos) + gettersSetters.toString() + "\n}\n";
                Files.write(f.toPath(), newContent.getBytes());
                System.out.println("Modified " + f.getName());
            }
        }
    }
}
