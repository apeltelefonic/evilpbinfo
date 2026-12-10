#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*103);
if(t==1){puts("5\n7 1 9 3 5");return 0;}
if(t==2){puts("1\n-1000000000");return 0;}
int n=t<5?21:99999;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=i;else if(t==6)x=n-i;else if(t==7)x=r()%3;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
