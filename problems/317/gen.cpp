#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1097);
if(t==1){puts("abacdc");return 0;}
if(t==2){puts("a");return 0;}
if(t==3){puts("abcde");return 0;}
int n=t<5?20:2000;int A=t==5?1:t==6?2:t==7?26:3;string s;for(int i=0;i<n;i++)s+='a'+r()%A;if(t==8)for(int i=0;i<n/2;i++)s[n-1-i]=s[i];if(t==9){s="";while((int)s.size()<n){string b;int L=r()%7+1;for(int i=0;i<L;i++)b+='a'+r()%3;string rb(b.rbegin(),b.rend());s+=b+rb;}s.resize(n);}
puts(s.c_str());}
