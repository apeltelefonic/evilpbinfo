#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*743);
if(t==1){puts("4\n4 3 2 6");return 0;}
if(t==2){puts("1\n1000000000");return 0;}
int n=t<5?20:200000;printf("%d\n",n);
for(int i=0;i<n;i++)printf("%lld ",t==5?1000000000LL:t==6?1LL:t==7?(long long)(i+1):(long long)(r()%1000000000)+1);puts("");}
