#include <bits/stdc++.h>
using namespace std;
string gen(mt19937&r,int n){ string s,st; const char*O="([{",*C=")]}"; while((int)s.size()<n){ int rem=n-s.size(); if(!st.empty()&&(rem<=(int)st.size()||r()%2)){ s+=st.back(); st.pop_back(); } else { int k=r()%3; s+=O[k]; st+=C[k]; } } return s; }
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*84);
 if(t==1){puts("{[()]}()");return 0;} if(t==2){puts(")");return 0;} if(t==3){puts("([)]");return 0;}
 int n=t<6?20:100000; string s=gen(r,n);
 if(t==5||t==7){ int p=r()%n; s[p]= s[p]==')'?']':(s[p]==']'?'}':(s[p]=='}'?')':s[p])); if(s==gen(r,0)){} }
 if(t==8) s=string(50000,'(')+string(50000,')');
 if(t==9) s=string(50000,'{')+string(49999,'}')+"{";
 if(t==10) s[0]='(' , s.back()=s.back(); 
 puts(s.c_str()); }
