import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../DbHandler'; // Correct relative path

function generateFourRandomNumbers() {
  const numbers = new Set();
  while (numbers.size < 4) {
    const randomNum = Math.floor(Math.random() * 8) + 1; // Generate numbers between 1 and 8
    numbers.add(randomNum);
  }
  return [...numbers];
}

function arrayOfNumberToArrayOfString(arrayOfNumbers) {
  return arrayOfNumbers.map((number) => number.toString().padStart(3, '0'));
}

  

//Hook that fetches words from Firestore, generates 4 random numbers, and stores them in a dictionary
function useFetchWords() {
  const [categories, setCategories] = useState({}); // Dictionary to store categories and their words

  useEffect(() => {
    const fetchWordsFromFirestore = async () => {
     
      const documentIds = arrayOfNumberToArrayOfString(generateFourRandomNumbers()); // List of document IDs
      try {
        const categoryDict = {};

        for (const documentId of documentIds) {
          const docRef = doc(db, 'Categories', documentId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            categoryDict[data.Category] = data.Words; // Use Category as key and Words as value
          } else {
            console.log(`No such document: ${documentId}`);
          }
        }

        setCategories(categoryDict); // Set the dictionary with categories and words
      } catch (error) {
        console.error('Error fetching words from Firestore:', error);
      }
    };

    fetchWordsFromFirestore();
  }, []);

  return categories;
}

export default useFetchWords;