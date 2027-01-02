import {
  CampusFacility,
  CampusInfo,
  CampusLocation,
  Department,
  FeedbackEntry,
  PathEdge,
  PathNode,
} from '../types/campus';

export const CAMPUS_IMAGES = {
  logo: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_5.34.28_PM_ce88a098.jpeg',
  hero: '/assets/aistudio/Serene_Buddha_Statue_on_Campus_330438fe.png',
  entrance: '/assets/aistudio/AMC_Institutions_Campus_Entrance_c6dba244.png',
  library: '/src/assets/images/amc_central_library_1796644155636.jpg',
  lab: '/src/assets/images/amc_engineering_lab_1796644157039.jpg',
};

export const INITIAL_CAMPUS_INFO: CampusInfo = {
  "collegeName": "AMC Engineering College",
  "shortName": "AMCEC",
  "affiliation": "Affiliated to VTU, Belagavi · Approved by AICTE",
  "address": "18th K.M., Kalkere, Bannerghatta Main Road",
  "cityStateZip": "Bengaluru, Karnataka 560083, India",
  "phone": "+91 80 2782 8655",
  "email": "campus.helpdesk@amceducation.in",
  "emergencyPhone": "+91 80 2782 8900",
  "securityPhone": "+91 80 2782 8901",
  "medicalPhone": "+91 80 2782 8902",
  "centerLat": 12.82855,
  "centerLng": 77.58895,
  "defaultZoom": 17,
  "sampleDataNotice": "Campus building pins, room numbers, and pathways are pre-populated with realistic sample data anchored on AMC Engineering College (Bannerghatta Main Road) and can be edited anytime in the Admin Dashboard."
};

export const INITIAL_LOCATIONS: CampusLocation[] = [
  {
    "id": "gate-main",
    "name": "Main Gate",
    "shortCode": "G-01",
    "category": "gate",
    "lat": 12.829261,
    "lng": 77.587724,
    "description": "Primary campus entry and visitor check-in gate along Bannerghatta Main Road with 24/7 security desk, pedestrian barrier-free lane, and campus shuttle stop.",
    "hours": "Open 24 Hours (Visitor entry 7:00 AM – 8:00 PM)",
    "accessible": true,
    "accessibilityNotes": "Level paved pedestrian entry lane with tactile paving.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": true,
    "isGate": true,
    "gateAccessType": "Pedestrian, Two-Wheelers, Four-Wheelers & Campus Buses",
    "isSample": true,
    "visitCount": 412,
    "image": "/assets/aistudio/AMC_Institutions_Campus_Entrance_c6dba244.png",
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Level",
        "summary": "Security Cabin, Visitor Pass Counter & Help Kiosk",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-g01-1",
            "roomNumber": "G-01A",
            "name": "Main Security Control Room",
            "type": "Service Counter",
            "accessible": true
          },
          {
            "id": "r-g01-2",
            "roomNumber": "G-01B",
            "name": "Visitor Registration & ID Desk",
            "type": "Service Counter",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-admin",
    "name": "Administrative Block",
    "shortCode": "ADM",
    "category": "admin",
    "lat": 12.828691,
    "lng": 77.588743,
    "description": "Central governance building housing the Principal Office, Admissions Cell, Accounts & Fee Counter, Examination Section, Placement Office, and Student Helpdesk.",
    "hours": "8:30 AM – 5:00 PM (Mon – Sat)",
    "accessible": true,
    "accessibilityNotes": "Front wheelchair ramp, wide automatic glass doors, central elevator to all floors, and accessible ground-floor washroom.",
    "hasElevator": true,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 389,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Reception, Admissions Office, Accounts & Student Helpdesk",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-adm-001",
            "roomNumber": "ADM-001",
            "name": "Central Reception & Enquiry",
            "type": "Service Counter",
            "accessible": true
          },
          {
            "id": "r-adm-002",
            "roomNumber": "ADM-002",
            "name": "Admissions & Counselling Cell",
            "type": "Department Office",
            "accessible": true
          },
          {
            "id": "r-adm-003",
            "roomNumber": "ADM-003",
            "name": "Accounts & Scholarship Desk",
            "type": "Service Counter",
            "accessible": true
          },
          {
            "id": "r-adm-004",
            "roomNumber": "ADM-004",
            "name": "Accessible Restroom & Water Point",
            "type": "Washroom",
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "First Floor",
        "summary": "Principal Office, Dean Academics & Board Room",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-adm-101",
            "roomNumber": "ADM-101",
            "name": "Principal Chamber",
            "type": "Faculty Office",
            "accessible": true
          },
          {
            "id": "r-adm-102",
            "roomNumber": "ADM-102",
            "name": "Vice Principal & Dean Academics",
            "type": "Faculty Office",
            "accessible": true
          },
          {
            "id": "r-adm-103",
            "roomNumber": "ADM-103",
            "name": "Academic Council Board Room",
            "type": "Seminar Hall",
            "capacity": 45,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 2,
        "label": "Second Floor",
        "summary": "Examination Section & Training & Placement Cell",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-adm-201",
            "roomNumber": "ADM-201",
            "name": "VTU Examination & Records Cell",
            "type": "Department Office",
            "accessible": true
          },
          {
            "id": "r-adm-202",
            "roomNumber": "ADM-202",
            "name": "Training & Placement Centre",
            "type": "Department Office",
            "accessible": true
          },
          {
            "id": "r-adm-203",
            "roomNumber": "ADM-203",
            "name": "Campus Interview Suites (1–4)",
            "type": "Seminar Hall",
            "capacity": 60,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-cse",
    "name": "Computer Science Block",
    "shortCode": "CSB",
    "category": "academic",
    "lat": 12.828895,
    "lng": 77.588201,
    "description": "Flagship computing academic block housing Computer Science & Engineering and Information Technology departments, high-performance computing labs, and smart lecture halls.",
    "hours": "8:00 AM – 6:30 PM (Mon – Sat)",
    "accessible": true,
    "accessibilityNotes": "Barrier-free south entrance ramp, dual elevators, wide corridors, and accessible washrooms on Ground and 2nd floors.",
    "hasElevator": true,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 540,
    "image": "/src/assets/images/amc_engineering_lab_1796644157039.jpg",
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "CSE Department Office, Programming Labs & Lobby",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-cs-001",
            "roomNumber": "CS-001",
            "name": "CSE Department Office & HOD Cabin",
            "type": "Department Office",
            "department": "Computer Science and Engineering",
            "accessible": true
          },
          {
            "id": "r-cs-002",
            "roomNumber": "CS-002",
            "name": "Data Structures & Algorithms Lab",
            "type": "Laboratory",
            "department": "Computer Science and Engineering",
            "capacity": 64,
            "accessible": true
          },
          {
            "id": "r-cs-003",
            "roomNumber": "CS-003",
            "name": "Smart Lecture Hall A",
            "type": "Classroom",
            "department": "Computer Science and Engineering",
            "capacity": 70,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "First Floor",
        "summary": "CSE Classrooms, AI & ML Research Lab, Faculty Wing",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-cs-101",
            "roomNumber": "CS-101",
            "name": "CSE Lecture Hall 101",
            "type": "Classroom",
            "department": "Computer Science and Engineering",
            "capacity": 65,
            "accessible": true
          },
          {
            "id": "r-cs-102",
            "roomNumber": "CS-102",
            "name": "CSE Lecture Hall 102",
            "type": "Classroom",
            "department": "Computer Science and Engineering",
            "capacity": 65,
            "accessible": true
          },
          {
            "id": "r-cs-104",
            "roomNumber": "CS-104",
            "name": "AI, Machine Learning & Data Science Lab",
            "type": "Laboratory",
            "department": "Computer Science and Engineering",
            "capacity": 60,
            "accessible": true
          },
          {
            "id": "r-cs-106",
            "roomNumber": "CS-106",
            "name": "CSE Senior Faculty Offices",
            "type": "Faculty Office",
            "department": "Computer Science and Engineering",
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 2,
        "label": "Second Floor",
        "summary": "Information Technology Department, Cloud & Cyber Lab",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-it-201",
            "roomNumber": "IT-201",
            "name": "IT Department Office & HOD Cabin",
            "type": "Department Office",
            "department": "Information Technology",
            "accessible": true
          },
          {
            "id": "r-it-202",
            "roomNumber": "IT-202",
            "name": "Cloud Computing & DevOps Lab",
            "type": "Laboratory",
            "department": "Information Technology",
            "capacity": 60,
            "accessible": true
          },
          {
            "id": "r-it-204",
            "roomNumber": "IT-204",
            "name": "Information Security & Networks Lab",
            "type": "Laboratory",
            "department": "Information Technology",
            "capacity": 55,
            "accessible": true
          },
          {
            "id": "r-it-205",
            "roomNumber": "IT-205",
            "name": "IT Lecture Hall 205",
            "type": "Classroom",
            "department": "Information Technology",
            "capacity": 65,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 3,
        "label": "Third Floor",
        "summary": "Project Innovation Studio & Department Seminar Hall",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-cs-301",
            "roomNumber": "CS-301",
            "name": "Capstone Project & Hackathon Studio",
            "type": "Laboratory",
            "department": "Computer Science and Engineering",
            "capacity": 80,
            "accessible": true
          },
          {
            "id": "r-cs-302",
            "roomNumber": "CS-302",
            "name": "Turing Seminar Hall",
            "type": "Seminar Hall",
            "department": "Computer Science and Engineering",
            "capacity": 140,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-library",
    "name": "Library",
    "shortCode": "LIB",
    "category": "library",
    "lat": 12.829042,
    "lng": 77.59017,
    "description": "Central Library & Information Centre featuring 68,000+ technical volumes, IEEE & VTU digital repositories, silent reading halls, and collaborative study pods.",
    "hours": "8:00 AM – 8:30 PM (Mon – Sat) · 9:30 AM – 4:00 PM (Sun)",
    "accessible": true,
    "accessibilityNotes": "Step-free ramp entrance on the south plaza side, elevator to all reading levels, and assistive screen-reader terminals.",
    "hasElevator": true,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 495,
    "image": "/src/assets/images/amc_central_library_1796644155636.jpg",
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Issue/Return Desk, Newspaper Lounge & Textbook Stacks",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-lib-001",
            "roomNumber": "LIB-001",
            "name": "Circulation & Smart ID Counter",
            "type": "Service Counter",
            "accessible": true
          },
          {
            "id": "r-lib-002",
            "roomNumber": "LIB-002",
            "name": "General Engineering Textbook Stacks",
            "type": "Reading Area",
            "capacity": 110,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "First Floor",
        "summary": "Quiet Reference Reading Hall & Digital Library",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-lib-101",
            "roomNumber": "LIB-101",
            "name": "Silent Reference Reading Hall",
            "type": "Reading Area",
            "capacity": 160,
            "accessible": true
          },
          {
            "id": "r-lib-102",
            "roomNumber": "LIB-102",
            "name": "Digital E-Journal & VTU Consortium Lab",
            "type": "Laboratory",
            "capacity": 50,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 2,
        "label": "Second Floor",
        "summary": "Group Study Pods, Research Thesis Archive & Faculty Carrels",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-lib-201",
            "roomNumber": "LIB-201",
            "name": "Collaborative Study Rooms (A–F)",
            "type": "Reading Area",
            "capacity": 48,
            "accessible": true
          },
          {
            "id": "r-lib-202",
            "roomNumber": "LIB-202",
            "name": "Postgraduate & PhD Research Wing",
            "type": "Reading Area",
            "capacity": 40,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-ece-eee",
    "name": "Electronics & Electrical Block",
    "shortCode": "EEB",
    "category": "laboratory",
    "lat": 12.82952,
    "lng": 77.58942,
    "description": "Dedicated circuits and systems block housing Electronics & Communication (ECE) and Electrical & Electronics (EEE) departments with VLSI, Embedded, and High-Voltage laboratories.",
    "hours": "8:00 AM – 6:00 PM (Mon – Sat)",
    "accessible": true,
    "accessibilityNotes": "Accessible entrance ramp via Academic Spine and central passenger elevator.",
    "hasElevator": true,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 286,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Electrical Machines Lab, Power Systems & EEE Office",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-ee-001",
            "roomNumber": "EE-001",
            "name": "Electrical Engineering Department Office",
            "type": "Department Office",
            "department": "Electrical Engineering",
            "accessible": true
          },
          {
            "id": "r-ee-002",
            "roomNumber": "EE-002",
            "name": "Electrical Machines & Drives Lab",
            "type": "Laboratory",
            "department": "Electrical Engineering",
            "capacity": 45,
            "accessible": true
          },
          {
            "id": "r-ee-003",
            "roomNumber": "EE-003",
            "name": "Power Electronics & Control Lab",
            "type": "Laboratory",
            "department": "Electrical Engineering",
            "capacity": 45,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "First Floor",
        "summary": "ECE Department Office, VLSI & Embedded Systems Labs",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-ec-101",
            "roomNumber": "EC-101",
            "name": "ECE Department Office & HOD Cabin",
            "type": "Department Office",
            "department": "Electronics and Communication",
            "accessible": true
          },
          {
            "id": "r-ec-102",
            "roomNumber": "EC-102",
            "name": "VLSI & Digital Signal Processing Lab",
            "type": "Laboratory",
            "department": "Electronics and Communication",
            "capacity": 50,
            "accessible": true
          },
          {
            "id": "r-ec-103",
            "roomNumber": "EC-103",
            "name": "Embedded Systems & IoT Lab",
            "type": "Laboratory",
            "department": "Electronics and Communication",
            "capacity": 50,
            "accessible": true
          },
          {
            "id": "r-ec-105",
            "roomNumber": "EC-105",
            "name": "ECE Lecture Hall 105",
            "type": "Classroom",
            "department": "Electronics and Communication",
            "capacity": 65,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 2,
        "label": "Second Floor",
        "summary": "Communication Lab, EEE Classrooms & Faculty Cabins",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-ec-201",
            "roomNumber": "EC-201",
            "name": "Microwave & Optical Communication Lab",
            "type": "Laboratory",
            "department": "Electronics and Communication",
            "capacity": 40,
            "accessible": true
          },
          {
            "id": "r-ee-202",
            "roomNumber": "EE-202",
            "name": "EEE Lecture Hall 202",
            "type": "Classroom",
            "department": "Electrical Engineering",
            "capacity": 60,
            "accessible": true
          },
          {
            "id": "r-ee-204",
            "roomNumber": "EE-204",
            "name": "ECE & EEE Faculty Wing",
            "type": "Faculty Office",
            "department": "Electronics and Communication",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-auditorium",
    "name": "Central Auditorium",
    "shortCode": "AUD",
    "category": "auditorium",
    "lat": 12.828469,
    "lng": 77.588732,
    "description": "Air-conditioned 800-seat auditorium with concert acoustics, dual projection walls, green rooms, and flanking seminar halls for convocations, hackathons, and cultural fests.",
    "hours": "8:30 AM – 7:30 PM (Event schedules vary)",
    "accessible": true,
    "accessibilityNotes": "Dedicated step-free front foyer ramp, reserved wheelchair seating bay in main hall, and accessible lobby restrooms.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 318,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Main Auditorium Hall, Stage, VIP Lounge & Foyer",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-aud-001",
            "roomNumber": "AUD-MAIN",
            "name": "Sir M. Visvesvaraya Main Auditorium",
            "type": "Seminar Hall",
            "capacity": 800,
            "accessible": true
          },
          {
            "id": "r-aud-002",
            "roomNumber": "AUD-002",
            "name": "Mini Seminar Hall — East Wing",
            "type": "Seminar Hall",
            "capacity": 150,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "Balcony Level",
        "summary": "Upper Balcony Seating & Audio-Visual Control Booth",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": false,
        "rooms": [
          {
            "id": "r-aud-101",
            "roomNumber": "AUD-BAL",
            "name": "Upper Balcony Gallery",
            "type": "Seminar Hall",
            "capacity": 220,
            "accessible": false
          }
        ]
      }
    ]
  },
  {
    "id": "loc-canteen",
    "name": "Main Canteen",
    "shortCode": "CAN",
    "category": "canteen",
    "lat": 12.827865,
    "lng": 77.589258,
    "description": "Spacious student food court serving South & North Indian meals, fresh fruit juices, bakery counter, and shaded outdoor seating adjacent to the central lawn.",
    "hours": "7:30 AM – 7:30 PM (Daily)",
    "accessible": true,
    "accessibilityNotes": "Flush ground-level entry from Auditorium Promenade with wide seating aisles.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 610,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Main Dining Hall, Beverage Bar & Shaded Courtyard",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-can-001",
            "roomNumber": "CAN-01",
            "name": "Main Dining & Self-Service Counter",
            "type": "Service Counter",
            "capacity": 260,
            "accessible": true
          },
          {
            "id": "r-can-002",
            "roomNumber": "CAN-02",
            "name": "Coffee & Quick Snacks Pavilion",
            "type": "Service Counter",
            "capacity": 60,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-mech",
    "name": "Mechanical Block",
    "shortCode": "MWB",
    "category": "laboratory",
    "lat": 12.827718,
    "lng": 77.590116,
    "description": "Industrial-grade workshop and academic block supporting Mechanical Engineering and Civil Engineering, featuring CNC machining, foundry, CAD/CAM labs, and concrete testing bays.",
    "hours": "8:00 AM – 5:30 PM (Mon – Sat)",
    "accessible": true,
    "accessibilityNotes": "Accessible ground-level entry via the South Workshop Service Road. Avoid the north stepped shortcut from Library for step-free travel.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": false,
    "visitCount": 244,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Machine Shop, Thermal Lab & Civil Materials Testing Lab",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-me-001",
            "roomNumber": "ME-001",
            "name": "Mechanical Engineering Dept Office",
            "type": "Department Office",
            "department": "Mechanical Engineering",
            "accessible": true
          },
          {
            "id": "r-me-002",
            "roomNumber": "ME-002",
            "name": "CNC & Machine Tool Workshop",
            "type": "Workshop",
            "department": "Mechanical Engineering",
            "capacity": 50,
            "accessible": true
          },
          {
            "id": "r-cv-003",
            "roomNumber": "CV-003",
            "name": "Concrete & Geotechnical Testing Lab",
            "type": "Laboratory",
            "department": "Civil Engineering",
            "capacity": 45,
            "accessible": true
          },
          {
            "id": "r-me-004",
            "roomNumber": "ME-004",
            "name": "Fluid Mechanics & Thermal Lab",
            "type": "Laboratory",
            "department": "Mechanical Engineering",
            "capacity": 45,
            "accessible": true
          }
        ]
      },
      {
        "floorNumber": 1,
        "label": "First Floor",
        "summary": "CAD/CAM Studio, Civil Dept Office & Drawing Halls",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-cv-101",
            "roomNumber": "CV-101",
            "name": "Civil Engineering Department Office",
            "type": "Department Office",
            "department": "Civil Engineering",
            "accessible": false
          },
          {
            "id": "r-me-102",
            "roomNumber": "ME-102",
            "name": "CAD / CAM & Robotics Design Lab",
            "type": "Laboratory",
            "department": "Mechanical Engineering",
            "capacity": 60,
            "accessible": false
          },
          {
            "id": "r-cv-103",
            "roomNumber": "CV-103",
            "name": "Surveying & Structural Design Studio",
            "type": "Classroom",
            "department": "Civil Engineering",
            "capacity": 65,
            "accessible": false
          },
          {
            "id": "r-me-104",
            "roomNumber": "ME-104",
            "name": "Mechanical Lecture Hall 104",
            "type": "Classroom",
            "department": "Mechanical Engineering",
            "capacity": 65,
            "accessible": false
          }
        ]
      }
    ]
  },
  {
    "id": "loc-sports",
    "name": "Sports Ground",
    "shortCode": "SPT",
    "category": "sports",
    "lat": 12.828644,
    "lng": 77.58988,
    "description": "Multi-sport outdoor complex including a full-size cricket and football turf, 200m track, floodlit basketball and volleyball courts, and the Department of Physical Education pavilion.",
    "hours": "6:00 AM – 8:00 PM (Daily)",
    "accessible": true,
    "accessibilityNotes": "Paved perimeter viewing walkway and step-free access to spectator pavilion.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 334,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Level",
        "summary": "Sports Pavilion, Equipment Store & Gym",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-spt-001",
            "roomNumber": "SPT-01",
            "name": "Physical Education Director Office",
            "type": "Department Office",
            "accessible": true
          },
          {
            "id": "r-spt-002",
            "roomNumber": "SPT-02",
            "name": "Indoor Fitness & Table Tennis Hall",
            "type": "Service Counter",
            "capacity": 40,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-parking",
    "name": "Parking Area",
    "shortCode": "PRK",
    "category": "parking",
    "lat": 12.829549,
    "lng": 77.588448,
    "description": "Shaded campus parking complex just inside Main Gate with segregated zones for student two-wheelers, visitor cars, EV charging points, and reserved accessible parking bays.",
    "hours": "6:30 AM – 9:30 PM (Daily)",
    "accessible": true,
    "accessibilityNotes": "4 reserved accessible bays next to the paved pedestrian path leading to Admin Block.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 305,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Surface Lot",
        "summary": "Zone A (Two-Wheelers), Zone B (Cars & Visitors), Accessible Bays",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": false,
        "rooms": [
          {
            "id": "r-prk-001",
            "roomNumber": "PRK-A",
            "name": "Student Two-Wheeler Bay (400 slots)",
            "type": "Service Counter",
            "accessible": true
          },
          {
            "id": "r-prk-002",
            "roomNumber": "PRK-B",
            "name": "Visitor & Accessible Car Bays",
            "type": "Service Counter",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-atm",
    "name": "Campus ATM Kiosk",
    "shortCode": "ATM",
    "category": "utility",
    "lat": 12.828937,
    "lng": 77.587777,
    "description": "24-hour multi-bank ATM and cash deposit kiosk positioned along Main Boulevard between Main Gate and Administrative Block.",
    "hours": "Open 24 Hours",
    "accessible": true,
    "accessibilityNotes": "Low-slope ramp and braille-enabled ATM keypad.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 221,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Level",
        "summary": "24/7 Dual ATM Terminals",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": false,
        "rooms": [
          {
            "id": "r-atm-01",
            "roomNumber": "ATM-01",
            "name": "SBI & Canara Bank Dual ATM",
            "type": "Service Counter",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-boys-hostel",
    "name": "Boys' Hostel",
    "shortCode": "BHS",
    "category": "hostel",
    "lat": 12.827226,
    "lng": 77.589832,
    "description": "On-campus men’s residential complex with twin/triple occupancy rooms, high-speed Wi-Fi, 24/7 warden desk, mess hall, and indoor recreation lounge.",
    "hours": "24/7 Residents · Visitor hours 9:00 AM – 6:30 PM",
    "accessible": true,
    "accessibilityNotes": "Ground-floor accessible rooms and ramp entry at main foyer.",
    "hasElevator": true,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 278,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Warden Office, Mess Dining Hall & Accessible Rooms",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-bh-001",
            "roomNumber": "BH-001",
            "name": "Chief Warden Office",
            "type": "Department Office",
            "accessible": true
          },
          {
            "id": "r-bh-002",
            "roomNumber": "BH-MESS",
            "name": "Hostel Mess & Dining Hall",
            "type": "Service Counter",
            "capacity": 180,
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-washrooms",
    "name": "Central Washroom Pavilion",
    "shortCode": "WSH",
    "category": "utility",
    "lat": 12.828775,
    "lng": 77.590213,
    "description": "Clean, regularly serviced public restroom pavilion at Central Plaza with separate Men’s, Women’s, and Wheelchair-Accessible unisex facilities (in addition to washrooms on every building floor).",
    "hours": "6:30 AM – 9:00 PM (Daily)",
    "accessible": true,
    "accessibilityNotes": "Level entry, grab bars, wide turning radius, and emergency pull cord.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 194,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Level",
        "summary": "Men’s, Women’s & Barrier-Free Restrooms",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-wsh-01",
            "roomNumber": "WSH-01",
            "name": "Wheelchair-Accessible Restroom",
            "type": "Washroom",
            "accessible": true
          },
          {
            "id": "r-wsh-02",
            "roomNumber": "WSH-02",
            "name": "Public Men’s & Women’s Washrooms",
            "type": "Washroom",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "loc-water",
    "name": "RO Drinking Water Hub",
    "shortCode": "WTR",
    "category": "utility",
    "lat": 12.82844,
    "lng": 77.590186,
    "description": "Central UV + RO chilled drinking water and bottle-refill station on the Academic Spine, supplementing water dispensers located inside every campus building.",
    "hours": "Open 24 Hours",
    "accessible": true,
    "accessibilityNotes": "Dual-height bottle refill taps suitable for wheelchair users.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": true,
    "visitCount": 230,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Level",
        "summary": "Chilled RO Water & Bottle Refill Point",
        "hasAccessibleWashroom": false,
        "hasDrinkingWater": true,
        "rooms": [
          {
            "id": "r-wtr-01",
            "roomNumber": "WTR-01",
            "name": "RO Chilled Water & Refill Kiosk",
            "type": "Drinking Water",
            "accessible": true
          }
        ]
      }
    ]
  },
  {
    "id": "gate-east",
    "name": "East Hostel Gate",
    "shortCode": "G-02",
    "category": "gate",
    "lat": 12.827786,
    "lng": 77.589854,
    "description": "Pedestrian and hostel access gate connecting Boys’ Hostel and Mechanical Workshop to Kalkere Link Road with ID-card entry.",
    "hours": "6:00 AM – 10:00 PM (Students & Staff ID)",
    "accessible": true,
    "accessibilityNotes": "Wide level pedestrian walkway.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": true,
    "gateAccessType": "Pedestrians & Hostel Residents (ID Required)",
    "isSample": true,
    "visitCount": 145,
    "floors": []
  },
  {
    "id": "loc-1798908322184",
    "name": "Girls' Hostel",
    "shortCode": "GHS",
    "category": "academic",
    "lat": 12.826926,
    "lng": 77.589492,
    "description": "Girls' Hostel at AMC Engineering College campus.",
    "hours": "8:00 AM – 6:00 PM (Mon – Sat)",
    "accessible": true,
    "accessibilityNotes": "Ramp access available.",
    "hasElevator": false,
    "hasRamp": true,
    "isEmergency": false,
    "isGate": false,
    "isSample": false,
    "visitCount": 0,
    "floors": [
      {
        "floorNumber": 0,
        "label": "Ground Floor",
        "summary": "Main Entrance",
        "hasAccessibleWashroom": true,
        "hasDrinkingWater": true,
        "rooms": []
      }
    ]
  }
];

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    "id": "dept-cse",
    "name": "Computer Science and Engineering",
    "shortName": "CSE",
    "buildingId": "loc-cse",
    "description": "Undergraduate and postgraduate programs focused on algorithms, artificial intelligence, distributed systems, and full-stack software engineering.",
    "floorsInfo": "Ground, 1st & 3rd Floors",
    "roomNumbers": [
      "CS-001",
      "CS-002",
      "CS-003",
      "CS-101",
      "CS-102",
      "CS-104",
      "CS-106",
      "CS-301",
      "CS-302"
    ],
    "hodOffice": "CS-001 (Ground Floor)",
    "labs": [
      "Data Structures Lab",
      "AI & ML Research Lab",
      "Capstone Innovation Studio"
    ],
    "contactEmail": "hod.cse@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-it",
    "name": "Information Technology",
    "shortName": "IT / ISE",
    "buildingId": "loc-cse",
    "description": "Specializes in information science, cloud infrastructure, cybersecurity, enterprise web platforms, and database systems.",
    "floorsInfo": "2nd Floor (West & East Wings)",
    "roomNumbers": [
      "IT-201",
      "IT-202",
      "IT-204",
      "IT-205"
    ],
    "hodOffice": "IT-201 (2nd Floor)",
    "labs": [
      "Cloud Computing & DevOps Lab",
      "Information Security & Networks Lab"
    ],
    "contactEmail": "hod.ise@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-ece",
    "name": "Electronics and Communication",
    "shortName": "ECE",
    "buildingId": "loc-ece-eee",
    "description": "Covers VLSI chip design, embedded IoT systems, digital signal processing, RF antennas, and next-generation wireless communications.",
    "floorsInfo": "1st & 2nd Floors",
    "roomNumbers": [
      "EC-101",
      "EC-102",
      "EC-103",
      "EC-105",
      "EC-201",
      "EE-204"
    ],
    "hodOffice": "EC-101 (1st Floor)",
    "labs": [
      "VLSI & DSP Lab",
      "Embedded Systems & IoT Lab",
      "Microwave & Optical Comm Lab"
    ],
    "contactEmail": "hod.ece@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-mech",
    "name": "Mechanical Engineering",
    "shortName": "ME",
    "buildingId": "loc-mech",
    "description": "Hands-on mechanical engineering spanning CNC manufacturing, robotics, thermal energy systems, fluid dynamics, and CAD/CAM product design.",
    "floorsInfo": "Ground & 1st Floors (North Bay)",
    "roomNumbers": [
      "ME-001",
      "ME-002",
      "ME-004",
      "ME-102",
      "ME-104"
    ],
    "hodOffice": "ME-001 (Ground Floor)",
    "labs": [
      "CNC & Machine Tool Workshop",
      "Fluid Mechanics & Thermal Lab",
      "CAD / CAM Studio"
    ],
    "contactEmail": "hod.mech@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-civil",
    "name": "Civil Engineering",
    "shortName": "CV",
    "buildingId": "loc-mech",
    "description": "Focuses on structural analysis, sustainable construction materials, geotechnical engineering, urban transport, and modern land surveying.",
    "floorsInfo": "Ground & 1st Floors (South Bay)",
    "roomNumbers": [
      "CV-003",
      "CV-101",
      "CV-103"
    ],
    "hodOffice": "CV-101 (1st Floor)",
    "labs": [
      "Concrete & Geotechnical Testing Lab",
      "Surveying & Structural Design Studio"
    ],
    "contactEmail": "hod.civil@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-eee",
    "name": "Electrical Engineering",
    "shortName": "EEE",
    "buildingId": "loc-ece-eee",
    "description": "Trains engineers in smart power grids, electrical machines, renewable energy conversion, power electronics, and industrial automation.",
    "floorsInfo": "Ground & 2nd Floors",
    "roomNumbers": [
      "EE-001",
      "EE-002",
      "EE-003",
      "EE-202"
    ],
    "hodOffice": "EE-001 (Ground Floor)",
    "labs": [
      "Electrical Machines & Drives Lab",
      "Power Electronics & Control Lab"
    ],
    "contactEmail": "hod.eee@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-science",
    "name": "Science Department",
    "shortName": "BSH",
    "buildingId": "loc-sci-mba",
    "description": "Foundational Engineering Physics, Engineering Chemistry, Applied Mathematics, and Professional Communication for first-year cohorts.",
    "floorsInfo": "Ground & 1st Floors",
    "roomNumbers": [
      "SC-001",
      "SC-002",
      "SC-003",
      "SC-101",
      "SC-102",
      "SC-103"
    ],
    "hodOffice": "SC-001 (Ground Floor)",
    "labs": [
      "Engineering Physics Lab",
      "Engineering Chemistry Lab",
      "Language & Soft Skills Lab"
    ],
    "contactEmail": "hod.science@amceducation.in",
    "isSample": true
  },
  {
    "id": "dept-mgmt",
    "name": "Management Department",
    "shortName": "MBA",
    "buildingId": "loc-sci-mba",
    "description": "Postgraduate MBA and executive studies in business analytics, corporate finance, operations strategy, and technology entrepreneurship.",
    "floorsInfo": "2nd Floor",
    "roomNumbers": [
      "MB-201",
      "MB-202",
      "MB-203"
    ],
    "hodOffice": "MB-201 (2nd Floor)",
    "labs": [
      "Business Analytics & Finance Lab",
      "MBA Case Study Amphitheatre"
    ],
    "contactEmail": "hod.mba@amceducation.in",
    "isSample": true
  }
];

export const INITIAL_FACILITIES: CampusFacility[] = [
  {
    "id": "fac-library",
    "name": "Library",
    "iconKey": "library",
    "locationId": "loc-library",
    "description": "Central Library with 68,000+ engineering books, IEEE digital archive, quiet study halls, and Wi-Fi reading desks.",
    "locationLabel": "Central Library Building · All 3 Floors",
    "hours": "8:00 AM – 8:30 PM",
    "accessibilityNote": "South ramp & elevator access",
    "isSample": true
  },
  {
    "id": "fac-canteen",
    "name": "Canteen",
    "iconKey": "canteen",
    "locationId": "loc-canteen",
    "description": "Multi-cuisine student cafeteria, freshly brewed coffee bar, and shaded courtyard dining.",
    "locationLabel": "Main Canteen · South Lawn Plaza",
    "hours": "7:30 AM – 7:30 PM",
    "accessibilityNote": "Flush ground-level entry",
    "isSample": true
  },
  {
    "id": "fac-auditorium",
    "name": "Auditorium",
    "iconKey": "auditorium",
    "locationId": "loc-auditorium",
    "description": "800-seat air-conditioned main auditorium and seminar wing for tech talks, orientations, and fests.",
    "locationLabel": "Central Auditorium · Main Promenade",
    "hours": "8:30 AM – 7:30 PM",
    "accessibilityNote": "Front ramp & reserved wheelchair seating",
    "isSample": true
  },
  {
    "id": "fac-sports",
    "name": "Sports Ground",
    "iconKey": "sports",
    "locationId": "loc-sports",
    "description": "Cricket & football field, 200m track, floodlit basketball court, and indoor fitness pavilion.",
    "locationLabel": "South Campus Athletics Complex",
    "hours": "6:00 AM – 8:00 PM",
    "accessibilityNote": "Paved perimeter viewing track",
    "isSample": true
  },
  {
    "id": "fac-medical",
    "name": "Medical Centre",
    "iconKey": "medical",
    "locationId": "loc-medical",
    "description": "Emergency first-aid clinic, campus doctor, 4-bed recovery bay, and 24/7 ambulance tie-up.",
    "locationLabel": "Medical Centre · Near Admin Block",
    "hours": "8:00 AM – 8:00 PM (24/7 Emergency)",
    "accessibilityNote": "Step-free clinic & ambulance bay",
    "isEmergency": true,
    "isSample": true
  },
  {
    "id": "fac-parking",
    "name": "Parking Area",
    "iconKey": "parking",
    "locationId": "loc-parking",
    "description": "Segregated shaded bays for student two-wheelers, visitor cars, EV charging, and accessible parking.",
    "locationLabel": "West Entrance Lot · Inside Main Gate",
    "hours": "6:30 AM – 9:30 PM",
    "accessibilityNote": "4 reserved step-free bays near boulevard",
    "isSample": true
  },
  {
    "id": "fac-atm",
    "name": "ATM",
    "iconKey": "atm",
    "locationId": "loc-atm",
    "description": "24/7 multi-bank ATM and cash deposit terminals positioned along Main Boulevard.",
    "locationLabel": "ATM Kiosk · Main Gate Boulevard",
    "hours": "Open 24 Hours",
    "accessibilityNote": "Low-slope ramp & tactile keypad",
    "isSample": true
  },
  {
    "id": "fac-boys-hostel",
    "name": "Boys' Hostel",
    "iconKey": "boys-hostel",
    "locationId": "loc-boys-hostel",
    "description": "Men’s residential hall with Wi-Fi rooms, dining mess, warden office, and indoor recreation.",
    "locationLabel": "South-East Residential Zone",
    "hours": "24/7 Residents",
    "accessibilityNote": "Ramp entry & elevator",
    "isSample": true
  },
  {
    "id": "fac-girls-hostel",
    "name": "Girls' Hostel",
    "iconKey": "girls-hostel",
    "locationId": "loc-1798908322184",
    "description": "Women’s residence with biometric access, 24/7 warden, study lounge, and dining hall.",
    "locationLabel": "North-West Residential Zone",
    "hours": "24/7 Residents",
    "accessibilityNote": "Ramp, elevator & accessible suites",
    "isSample": true
  },
  {
    "id": "fac-washrooms",
    "name": "Washrooms",
    "iconKey": "washrooms",
    "locationId": "loc-washrooms",
    "description": "Central Plaza restroom pavilion plus gender-separated and accessible washrooms inside every academic block.",
    "locationLabel": "Central Plaza Pavilion & All Blocks",
    "hours": "6:30 AM – 9:00 PM",
    "accessibilityNote": "Dedicated wheelchair-accessible restroom",
    "isSample": true
  },
  {
    "id": "fac-water",
    "name": "Drinking Water Facilities",
    "iconKey": "water",
    "locationId": "loc-water",
    "description": "UV + RO chilled drinking water and bottle-refill station on the Academic Spine plus coolers on every floor.",
    "locationLabel": "Academic Spine Hub & All Building Floors",
    "hours": "Open 24 Hours",
    "accessibilityNote": "Dual-height accessible bottle refill taps",
    "isSample": true
  }
];

export const INITIAL_PATH_NODES: PathNode[] = [
  {
    "id": "n-main-gate",
    "lat": 12.829261,
    "lng": 77.587724,
    "label": "Main Gate",
    "locationId": "gate-main"
  },
  {
    "id": "n-parking",
    "lat": 12.829549,
    "lng": 77.588448,
    "label": "Parking Area",
    "locationId": "loc-parking"
  },
  {
    "id": "n-atm",
    "lat": 12.828937,
    "lng": 77.587777,
    "label": "Campus ATM Kiosk",
    "locationId": "loc-atm"
  },
  {
    "id": "n-admin",
    "lat": 12.828691,
    "lng": 77.588743,
    "label": "Administrative Block",
    "locationId": "loc-admin"
  },
  {
    "id": "n-sports",
    "lat": 12.828644,
    "lng": 77.58988,
    "label": "Sports Ground",
    "locationId": "loc-sports"
  },
  {
    "id": "n-water",
    "lat": 12.82844,
    "lng": 77.590186,
    "label": "RO Drinking Water Hub",
    "locationId": "loc-water"
  },
  {
    "id": "n-cse",
    "lat": 12.828895,
    "lng": 77.588201,
    "label": "Computer Science Block",
    "locationId": "loc-cse"
  },
  {
    "id": "n-ece-eee",
    "lat": 12.82952,
    "lng": 77.58942,
    "label": "Electronics & Electrical Block",
    "locationId": "loc-ece-eee"
  },
  {
    "id": "n-library",
    "lat": 12.829042,
    "lng": 77.59017,
    "label": "Library",
    "locationId": "loc-library"
  },
  {
    "id": "n-washrooms",
    "lat": 12.828775,
    "lng": 77.590213,
    "label": "Central Washroom Pavilion",
    "locationId": "loc-washrooms"
  },
  {
    "id": "n-auditorium",
    "lat": 12.828469,
    "lng": 77.588732,
    "label": "Central Auditorium",
    "locationId": "loc-auditorium"
  },
  {
    "id": "n-canteen",
    "lat": 12.827865,
    "lng": 77.589258,
    "label": "Main Canteen",
    "locationId": "loc-canteen"
  },
  {
    "id": "n-mech",
    "lat": 12.827718,
    "lng": 77.590116,
    "label": "Mechanical Block",
    "locationId": "loc-mech"
  },
  {
    "id": "n-boys-hostel",
    "lat": 12.827226,
    "lng": 77.589832,
    "label": "Boys' Hostel",
    "locationId": "loc-boys-hostel"
  },
  {
    "id": "n-east-gate",
    "lat": 12.827786,
    "lng": 77.589854,
    "label": "East Hostel Gate",
    "locationId": "gate-east"
  },
  {
    "id": "n-plaza-junction",
    "lat": 12.82854,
    "lng": 77.58868,
    "label": "Central Academic Plaza"
  },
  {
    "id": "n-loc-1798908322184",
    "lat": 12.826926,
    "lng": 77.589492,
    "label": "Girls' Hostel",
    "locationId": "loc-1798908322184"
  }
];

export const INITIAL_PATH_EDGES: PathEdge[] = [
  {
    "id": "e-1",
    "from": "n-main-gate",
    "to": "n-atm",
    "pathName": "Main Boulevard",
    "accessible": true
  },
  {
    "id": "e-2",
    "from": "n-main-gate",
    "to": "n-parking",
    "pathName": "West Parking Lane",
    "accessible": true
  },
  {
    "id": "e-3",
    "from": "n-atm",
    "to": "n-admin",
    "pathName": "Main Boulevard",
    "accessible": true
  },
  {
    "id": "e-4",
    "from": "n-atm",
    "to": "n-parking",
    "pathName": "Parking Connector Path",
    "accessible": true
  },
  {
    "id": "e-6",
    "from": "n-parking",
    "to": "n-sports",
    "pathName": "Sports Perimeter Walk",
    "accessible": true
  },
  {
    "id": "e-9",
    "from": "n-admin",
    "to": "n-plaza-junction",
    "pathName": "Central Plaza Walkway",
    "accessible": true
  },
  {
    "id": "e-14",
    "from": "n-plaza-junction",
    "to": "n-water",
    "pathName": "Academic Spine",
    "accessible": true
  },
  {
    "id": "e-15",
    "from": "n-plaza-junction",
    "to": "n-auditorium",
    "pathName": "Auditorium Promenade",
    "accessible": true
  },
  {
    "id": "e-16",
    "from": "n-plaza-junction",
    "to": "n-washrooms",
    "pathName": "Central Plaza East Walk",
    "accessible": true
  },
  {
    "id": "e-17",
    "from": "n-water",
    "to": "n-cse",
    "pathName": "CSE Courtyard Path",
    "accessible": true
  },
  {
    "id": "e-18",
    "from": "n-water",
    "to": "n-library",
    "pathName": "Library Courtyard Steps (8 Steps)",
    "accessible": false,
    "surfaceNote": "Outdoor stone stairs — use Central Plaza Ramp for step-free access"
  },
  {
    "id": "e-19",
    "from": "n-washrooms",
    "to": "n-library",
    "pathName": "Library South Accessible Ramp",
    "accessible": true,
    "surfaceNote": "Step-free gentle gradient ramp"
  },
  {
    "id": "e-20",
    "from": "n-cse",
    "to": "n-ece-eee",
    "pathName": "Engineering Spine North",
    "accessible": true
  },
  {
    "id": "e-21",
    "from": "n-library",
    "to": "n-ece-eee",
    "pathName": "Library-ECE Breezeway",
    "accessible": true
  },
  {
    "id": "e-25",
    "from": "n-auditorium",
    "to": "n-canteen",
    "pathName": "Cafeteria Walk",
    "accessible": true
  },
  {
    "id": "e-26",
    "from": "n-auditorium",
    "to": "n-washrooms",
    "pathName": "Central Plaza South Walk",
    "accessible": true
  },
  {
    "id": "e-27",
    "from": "n-sports",
    "to": "n-canteen",
    "pathName": "South Lawn Path",
    "accessible": true
  },
  {
    "id": "e-28",
    "from": "n-library",
    "to": "n-mech",
    "pathName": "Workshop Terrace Steps (10 Steps)",
    "accessible": false,
    "surfaceNote": "Stepped shortcut — use Workshop Service Road for wheelchair access"
  },
  {
    "id": "e-29",
    "from": "n-washrooms",
    "to": "n-mech",
    "pathName": "Workshop Accessible Road",
    "accessible": true
  },
  {
    "id": "e-30",
    "from": "n-ece-eee",
    "to": "n-mech",
    "pathName": "East Engineering Drive",
    "accessible": true
  },
  {
    "id": "e-31",
    "from": "n-canteen",
    "to": "n-boys-hostel",
    "pathName": "Hostel Promenade",
    "accessible": true
  },
  {
    "id": "e-32",
    "from": "n-mech",
    "to": "n-east-gate",
    "pathName": "East Gate Road",
    "accessible": true
  },
  {
    "id": "e-33",
    "from": "n-boys-hostel",
    "to": "n-east-gate",
    "pathName": "Hostel Gate Lane",
    "accessible": true
  },
  {
    "id": "e-34",
    "from": "n-mech",
    "to": "n-boys-hostel",
    "pathName": "East Campus Connector",
    "accessible": true
  },
  {
    "id": "e-loc-1798908322184",
    "from": "n-loc-1798908322184",
    "to": "n-boys-hostel",
    "pathName": "Girls' Hostel Access Path",
    "accessible": true
  }
];

export const INITIAL_FEEDBACK: FeedbackEntry[] = [
  {
    "id": "fb-101",
    "name": "Ananya Rao",
    "email": "ananya.rao@amceducation.in",
    "role": "Student",
    "category": "Accessibility",
    "message": "The step-free ramp path from Central Plaza to the Library south entrance is clearly marked now. Would love elevator signage highlighted for CS Block too.",
    "createdAt": "2026-12-04T09:15:00.000Z",
    "status": "open"
  },
  {
    "id": "fb-102",
    "name": "Prof. Raghavendra Kulkarni",
    "email": "raghavendra.k@amceducation.in",
    "role": "Faculty",
    "category": "Missing Room",
    "message": "Please verify that Turing Seminar Hall (CS-302) shows capacity 140 on the 3rd floor of Computer Science Block.",
    "createdAt": "2026-12-02T14:40:00.000Z",
    "status": "resolved",
    "adminNote": "Verified room CS-302 capacity (140) on 3rd floor directory."
  }
];
