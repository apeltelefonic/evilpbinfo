#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*77);
 if(t==1){puts("iad");return 0;} if(t==2){puts("z");return 0;}
 int n=t<5?30:200000; string s(n,'a');
 if(t==3) for(int i=0;i<n;i++) s[i]='a'+r()%2;
 else if(t==4||t==6) for(int i=0;i<n;i++) s[i]='a'+r()%26;
 else if(t==5) {} 
 else if(t==7){ for(int i=0;i<n;i++) s[i]='a'+r()%26; for(int i=n/3;i<n;i++) s[i]=s[n-1-(i-n/3)]; }
 else if(t==8){ for(int i=0;i<n-1;i++) s[i]='a'; s[n-1]='b'; }
 else if(t==9){ for(int i=0;i<n;i++) s[i]='a'+(i%3==2); }
 else { s[0]='b'; for(int i=1;i<n;i++) s[i]='a'+r()%2; for(int i=1;i<n/2;i++) s[n-i]=s[i]; }
 puts(s.c_str()); }
