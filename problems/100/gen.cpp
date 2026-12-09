#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*100+13);
 if(t==1){puts("5 6 1\n1 2 7\n1 3 2\n3 2 3\n2 4 1\n3 4 10\n4 1 20");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;int m=t==2?0:t<=4?15:t<=6?3000:200000;int W=t>=9?1000000000:t>=5?1000:20;
 printf("%d %d %d\n",n,m,(int)(r()%n+1));
 for(int i=0;i<m;i++){int x,y;if(t!=5&&i<n-1&&t!=7){x=i+2;y=r()%(i+1)+1;}else{x=r()%n+1;y=r()%n+1;}printf("%d %d %d\n",x,y,(int)(r()%W+1));}}
