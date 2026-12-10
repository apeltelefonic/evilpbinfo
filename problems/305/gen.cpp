#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1021);
if(t==1){puts("abacabad");return 0;}
if(t==2){puts("x");return 0;}
if(t==3){puts("ab");return 0;}
int n=t<5?30:1000000;string s;int A=t==5?1:t==6?2:26;for(int i=0;i<n;i++)s+='a'+r()%A;
if(t==7||t==8||t==9){int L=t==7?n:t==8?n/2:n-1;for(int i=0;i<L/2;i++)s[L-1-i]=s[i];}
if(t==10){int L=999;for(int i=0;i<L/2;i++)s[L-1-i]=s[i];}
puts(s.c_str());}
