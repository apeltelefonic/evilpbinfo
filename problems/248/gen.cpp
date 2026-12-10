#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*631);
if(t==1){puts("8\n3 1 4 1 5 9 2 6");return 0;}
if(t==2){puts("1\n5");return 0;}
if(t==3){puts("5\n7 7 7 7 7");return 0;}
int n=t<5?20:200000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=i;else if(t==6)x=n-i;else if(t==7)x=i/2;else if(t==8)x=(long long)i*1000+(long long)(r()%100000);else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
