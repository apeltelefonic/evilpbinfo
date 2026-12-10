#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*659);
if(t==1){puts("infern");return 0;}
if(t==2){puts("z");return 0;}
if(t==3){puts("abcba");return 0;}
int n=t<5?15:3000;int A=t==5?1:t==6?2:t==7?26:4;string s;for(int i=0;i<n;i++)s+='a'+r()%A;
if(t==8){for(int i=0;i<n/2;i++)s[n-1-i]=s[i];for(int k=0;k<50;k++)s[r()%n]='z';}
puts(s.c_str());}
