#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*96+1);
 if(t==1){puts("7 7 2\n1 6\n1 2\n2 3\n3 4\n4 5\n6 7\n7 5\n2 6");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;int m=t==2?0:t==8?n-1:min((long long)2*n,(long long)n*(n-1)/2);int k=t==10?1:1+r()%5;
 vector<pair<int,int>>e;
 if(t==8){for(int i=2;i<=n;i++)e.push_back({i-1,i});} // lant lung
 else if(t==2){}
 else{for(int i=2;i<=n;i++)if(t!=5&&t!=9)e.push_back({(int)(r()%(i-1))+1,i});while((int)e.size()<m){int x=r()%n+1,y=r()%n+1;if(x!=y)e.push_back({x,y});}}
 if(t==10){e.clear();for(int i=2;i<=n;i++)e.push_back({i-1,i});}
 printf("%d %d %d\n",n,(int)e.size(),k);for(int i=0;i<k;i++)printf("%d ",t>=8?1:(int)(r()%n+1));printf("\n");
 for(auto&p:e)printf("%d %d\n",p.first,p.second);}
