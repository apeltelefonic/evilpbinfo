#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*227);
if(t==1){puts("4\n1 3 4 8");return 0;}
if(t==2){puts("1\n5");return 0;}
if(t==3){puts("3\n-3 1 -1000000000");return 0;}
int n=t<6?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=t<6?(long long)(r()%21)-10:(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
