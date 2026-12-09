#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*75);
 if(t==1){puts("diavolul te iubeste");return 0;}
 if(t==2){puts("a");return 0;} if(t==3){puts("xyz");return 0;}
 int n=t<6?50:1000; string s(n,'a');
 for(int i=0;i<n;i++){ s[i]= (r()%6==0)?' ':'a'+r()%26; if(t==9) s[i]="aeiou"[r()%5]; }
 if(t==9) s[n/2]=' '; s[0]='q'; s[n-1]='z'; puts(s.c_str()); }
