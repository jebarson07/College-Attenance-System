#!/bin/bash
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/private String id;/private UUID id = UUID.randomUUID();/g' {} +
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/String studentId/UUID studentId/g' {} +
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/String teacherId/UUID teacherId/g' {} +
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/String subjectId/UUID subjectId/g' {} +
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/String sessionId/UUID sessionId/g' {} +
find backend/src/main/java/com/attendance/model -name "*.java" -exec sed -i 's/String editedById/UUID editedById/g' {} +

find backend/src/main/java/com/attendance/repository -name "*.java" -exec sed -i 's/String>/UUID>/g' {} +
find backend/src/main/java/com/attendance/repository -name "*.java" -exec sed -i 's/String studentId/UUID studentId/g' {} +
find backend/src/main/java/com/attendance/repository -name "*.java" -exec sed -i 's/String sessionId/UUID sessionId/g' {} +
find backend/src/main/java/com/attendance/repository -name "*.java" -exec sed -i 's/String subjectId/UUID subjectId/g' {} +

