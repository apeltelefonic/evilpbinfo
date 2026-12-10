#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*211);
if(t==1){puts("4\n1 2 3 4");return 0;}
if(t==2){puts("3\n-2 0 -3");return 0;}
if(t==3){puts("2\n1000000000 -1000000000");return 0;}
int n=t<6?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=(long long)(r()%2000000001)-1000000000;if(t==6)x=x/2*2;printf("%lld ",x);}puts("");}
