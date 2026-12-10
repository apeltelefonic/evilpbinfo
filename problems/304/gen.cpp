#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1019);
if(t==1){puts("abcabcab");return 0;}
if(t==2){puts("q");return 0;}
if(t==3){puts("abcd");return 0;}
int n=t<5?30:1000000;int per=t==4?4:t==5?1:t==6?999999:t==7?7:t==8?123456:t==9?n:333;string base;for(int i=0;i<per;i++)base+='a'+r()%(t==7?2:26);string s;for(int i=0;i<n;i++)s+=base[i%per];if(t==10)s[n-1]=s[n-1]=='z'?'y':s[n-1]+1;puts(s.c_str());}
