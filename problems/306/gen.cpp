#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1031);
if(t==1){puts("2\nabab");return 0;}
if(t==2){puts("1\nz");return 0;}
if(t==3){puts("3\naaaaaa");return 0;}
int n=t<5?40:200000;int A=t==4?2:t==5?2:t==6?26:t==7?3:t==8?1:4;int k=t==4?3:t==5?17:t==6?1:t==7?10:t==8?100:t==9?n/2:1000;string s;for(int i=0;i<n;i++)s+='a'+r()%A;
if(t==10){string b;for(int i=0;i<500;i++)b+='a'+r()%4;s="";while((int)s.size()<n)s+=b;s.resize(n);s[n/2]='z';}
printf("%d\n%s\n",k,s.c_str());}
