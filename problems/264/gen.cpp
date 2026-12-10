#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*739);
if(t==1){puts("6 3\n5 1 9 3 7 2");return 0;}
if(t==2){puts("1 1\n0");return 0;}
int n=t<5?20:200000,k=t==3?1:t==4?20:t==5?n:t==6?1000:t==7?1:(int)(r()%n)+1;printf("%d %d\n",n,k);
for(int i=0;i<n;i++)printf("%lld ",t==8?(long long)i:t==9?(long long)(n-i):(long long)(r()%1000000001));puts("");}
