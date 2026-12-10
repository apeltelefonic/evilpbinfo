#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*199);
if(t==1){puts("6\n0 3 0 0 5 1");return 0;}
if(t==2){puts("3\n0 0 0");return 0;}
if(t==3){puts("1\n-7");return 0;}
int n=t<6?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=r()%3?0:(long long)(r()%2000000001)-1000000000;if(t==6)x=0;if(t==7)x=i+1;printf("%lld ",x);}puts("");}
